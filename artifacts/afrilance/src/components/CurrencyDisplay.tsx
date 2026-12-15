import { useQuery } from "@tanstack/react-query";
import { formatBudget, formatCurrency } from "@/lib/format";
import { servicesApiUrl } from "@/lib/services";

interface GhsUsdRate {
  rate: number;
  updatedAt: string;
}

function isGhsUsdRate(value: unknown): value is GhsUsdRate {
  return (
    typeof value === "object" &&
    value !== null &&
    "rate" in value &&
    typeof value.rate === "number" &&
    Number.isFinite(value.rate) &&
    value.rate > 0 &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
  );
}

function useGhsUsdRate() {
  return useQuery({
    queryKey: ["currency", "GHS", "USD"],
    queryFn: async (): Promise<GhsUsdRate> => {
      const response = await fetch(servicesApiUrl("/api/currency/usd-rate"));
      if (!response.ok) {
        throw new Error(`Could not load USD exchange rate (${response.status})`);
      }

      const data: unknown = await response.json();
      if (!isGhsUsdRate(data)) {
        throw new Error("USD exchange-rate response was invalid");
      }
      return data;
    },
    staleTime: 60 * 60 * 1000,
  });
}

function formatUsd(amount: number): string {
  return `${new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)} USD`;
}

function UsdEstimate({ amount }: { amount: number }) {
  const { data, isPending, isError } = useGhsUsdRate();

  if (isPending) {
    return <span className="text-xs font-normal text-muted-foreground">Loading USD estimate…</span>;
  }
  if (isError || !data) {
    return <span className="text-xs font-normal text-muted-foreground">USD estimate unavailable</span>;
  }

  return (
    <span
      className="text-xs font-normal text-muted-foreground"
      title={`Approximate conversion. Exchange rate updated ${data.updatedAt}.`}
    >
      ≈ {formatUsd(amount * data.rate)}
    </span>
  );
}

export function CurrencyAmount({
  amount,
  className = "",
  suffix = "",
}: {
  amount: number | null | undefined;
  className?: string;
  suffix?: string;
}) {
  if (amount == null) return <span>—</span>;

  return (
    <span className={`inline-flex flex-col leading-tight ${className}`}>
      <span>{formatCurrency(amount)}{suffix}</span>
      <UsdEstimate amount={amount} />
    </span>
  );
}

export function CurrencyBudget({
  min,
  max,
  type,
  className = "",
}: {
  min: number | null | undefined;
  max: number | null | undefined;
  type: string;
  className?: string;
}) {
  const { data, isPending, isError } = useGhsUsdRate();
  if (!min && !max) return <span>Negotiable</span>;

  const usdBudget = data
    ? formatUsdBudget(min, max, type, data.rate)
    : null;

  return (
    <span className={`inline-flex flex-col leading-tight ${className}`}>
      <span>{formatBudget(min, max, type)}</span>
      {usdBudget ? (
        <span
          className="text-xs font-normal text-muted-foreground"
          title={`Approximate conversion. Exchange rate updated ${data?.updatedAt}.`}
        >
          ≈ {usdBudget}
        </span>
      ) : (
        <span className="text-xs font-normal text-muted-foreground">
          {isPending ? "Loading USD estimate…" : isError ? "USD estimate unavailable" : ""}
        </span>
      )}
    </span>
  );
}

function formatUsdBudget(
  min: number | null | undefined,
  max: number | null | undefined,
  type: string,
  rate: number,
): string {
  const suffix = type === "hourly" ? "/hr" : "";
  if (min && max) {
    return `${formatUsd(min * rate)} – ${formatUsd(max * rate)}${suffix}`;
  }
  if (min) return `From ${formatUsd(min * rate)}${suffix}`;
  return `Up to ${formatUsd((max ?? 0) * rate)}${suffix}`;
}
