import { Router } from "express";
import axios from "axios";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { db, profilesTable } from "@workspace/db";
import { z } from "zod";

const router = Router();

router.get("/config/public", (_req, res) => {
  res.json({
    paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY ?? "",
  });
});

let ghsUsdRateCache: {
  data: { rate: number; updatedAt: string };
  fetchedAt: number;
} | null = null;
const FX_CACHE_TTL_MS = 60 * 60 * 1000;

router.get("/currency/usd-rate", async (req, res): Promise<void> => {
  if (ghsUsdRateCache && Date.now() - ghsUsdRateCache.fetchedAt < FX_CACHE_TTL_MS) {
    res.json(ghsUsdRateCache.data);
    return;
  }

  try {
    const { data } = await axios.get<{
      result?: string;
      base_code?: string;
      rates?: { USD?: number };
      time_last_update_utc?: string;
    }>("https://open.er-api.com/v6/latest/GHS", { timeout: 5000 });
    const rate = data.rates?.USD;

    if (
      data.result !== "success" ||
      data.base_code !== "GHS" ||
      typeof rate !== "number" ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      throw new Error("Exchange-rate provider returned an invalid GHS/USD rate");
    }

    const result = {
      rate,
      updatedAt: data.time_last_update_utc ?? new Date().toISOString(),
    };
    ghsUsdRateCache = { data: result, fetchedAt: Date.now() };
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Could not fetch GHS/USD exchange rate");
    res.status(502).json({ error: "Could not fetch USD exchange rate" });
  }
});

let banksCache: { data: unknown; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

router.get("/payments/banks", async (req, res): Promise<void> => {
  try {
    if (banksCache && Date.now() - banksCache.fetchedAt < CACHE_TTL_MS) {
      res.json(banksCache.data);
      return;
    }

    const { data } = await axios.get("https://api.paystack.co/bank", {
      params: { currency: "GHS", use_cursor: false, perPage: 100 },
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    });

    const banks = (
      data.data as Array<{
        name: string;
        code: string;
        type: string;
        active: boolean;
        supports_transfer: boolean;
      }>
    )
      .filter((b) => b.active && b.supports_transfer)
      .map((b) => ({ name: b.name, code: b.code, type: b.type }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const result = { banks };
    banksCache = { data: result, fetchedAt: Date.now() };
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Could not fetch bank list from Paystack");
    res.status(502).json({ error: "Could not fetch bank list from Paystack" });
  }
});

router.post("/payments/resolve-account", async (req, res): Promise<void> => {
  const userId = getAuth(req)?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const [profile] = await db.select({ role: profilesTable.role }).from(profilesTable)
    .where(eq(profilesTable.userId, userId));
  if (profile?.role !== "freelancer") {
    res.status(403).json({ error: "Only freelancers can verify payout accounts" });
    return;
  }

  const parsed = z.object({
    accountNumber: z.string().trim().regex(/^\d{10,32}$/),
    bankCode: z.string().trim().min(1).max(32),
  }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { accountNumber, bankCode } = parsed.data;

  try {
    const { data } = await axios.get(
      "https://api.paystack.co/bank/resolve",
      {
        params: { account_number: accountNumber, bank_code: bankCode },
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      },
    );

    if (data.status && data.data?.account_name) {
      res.json({ verified: true });
    } else {
      res.status(404).json({ error: "Account not found" });
    }
  } catch (err: any) {
    req.log.error({ err, bankCode }, "Could not resolve payout account with Paystack");
    const msg =
      err?.response?.data?.message ?? "Could not resolve account";
    res.status(422).json({ error: msg });
  }
});

export default router;
