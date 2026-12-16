import { eq, like } from "drizzle-orm";
import { db, jobsTable, profilesTable, servicesTable } from "@workspace/db";

const freelancerProfiles = [
  {
    userId: "demo:freelancer-amara",
    name: "Amara Okafor",
    role: "freelancer",
    category: "Software Development",
    location: "Lagos, Nigeria",
    bio: "Full-stack developer building reliable web platforms for African startups and growing businesses.",
    skills: ["React", "Node.js", "PostgreSQL"],
    languages: ["English", "Igbo"],
    hourlyRate: 85,
    completedJobs: 28,
    avgRating: 4.9,
    totalReviews: 24,
    featured: true,
    isVerified: true,
    isTopRated: true,
  },
  {
    userId: "demo:freelancer-leila",
    name: "Leila Mensah",
    role: "freelancer",
    category: "Design & Creative",
    location: "Accra, Ghana",
    bio: "Brand designer creating memorable identities, digital products, and campaign experiences.",
    skills: ["Brand Identity", "Figma", "Illustration"],
    languages: ["English", "Twi"],
    hourlyRate: 68,
    completedJobs: 19,
    avgRating: 4.8,
    totalReviews: 17,
    featured: true,
    isVerified: true,
  },
  {
    userId: "demo:freelancer-kwame",
    name: "Kwame Badu",
    role: "freelancer",
    category: "Digital Marketing",
    location: "Kumasi, Ghana",
    bio: "Growth marketer focused on useful content, paid social, and measurable customer acquisition.",
    skills: ["SEO", "Content Strategy", "Meta Ads"],
    languages: ["English"],
    hourlyRate: 55,
    completedJobs: 34,
    avgRating: 4.7,
    totalReviews: 31,
    featured: true,
    isVerified: true,
  },
  {
    userId: "demo:freelancer-fatima",
    name: "Fatima Bello",
    role: "freelancer",
    category: "Data Science",
    location: "Abuja, Nigeria",
    bio: "Data analyst turning operational and customer data into clear decisions and useful dashboards.",
    skills: ["Python", "SQL", "Power BI"],
    languages: ["English", "Hausa"],
    hourlyRate: 72,
    completedJobs: 22,
    avgRating: 4.9,
    totalReviews: 20,
    featured: true,
    isVerified: true,
  },
  {
    userId: "demo:freelancer-thandi",
    name: "Thandiwe Dlamini",
    role: "freelancer",
    category: "Writing & Content",
    location: "Cape Town, South Africa",
    bio: "Long-form and UX writer helping companies explain complex products in a human, credible voice.",
    skills: ["UX Writing", "Copywriting", "Editorial"],
    languages: ["English", "Zulu"],
    hourlyRate: 48,
    completedJobs: 41,
    avgRating: 4.8,
    totalReviews: 36,
    featured: true,
    isVerified: true,
  },
];

const localServiceProfiles = [
  {
    userId: "demo:service-akosua",
    name: "Akosua Serwaa",
    role: "freelancer",
    avatarUrl: "/demo-avatars/akosua-serwaa.svg",
    category: "Tailoring & Fashion",
    location: "Accra, Ghana",
    bio: "Sample tailor offering custom clothing, garment alterations, and traditional occasion wear.",
    skills: ["Tailoring", "Alterations", "Custom Clothing"],
    languages: ["English", "Twi"],
  },
  {
    userId: "demo:service-kwame",
    name: "Kwame Asare",
    role: "freelancer",
    avatarUrl: "/demo-avatars/kwame-asare.svg",
    category: "Plumbing",
    location: "Kumasi, Ghana",
    bio: "Sample plumber handling home repairs, leak checks, tap replacements, and fixture installation.",
    skills: ["Plumbing", "Leak Repairs", "Fixture Installation"],
    languages: ["English", "Twi"],
  },
  {
    userId: "demo:service-chinedu",
    name: "Chinedu Obi",
    role: "freelancer",
    avatarUrl: "/demo-avatars/chinedu-obi.svg",
    category: "Repairs & Maintenance",
    location: "Lagos, Nigeria",
    bio: "Sample mechanic providing vehicle inspections, diagnostics, and routine maintenance.",
    skills: ["Vehicle Diagnostics", "Auto Repair", "Maintenance"],
    languages: ["English", "Igbo"],
  },
  {
    userId: "demo:service-zainab",
    name: "Zainab Musa",
    role: "freelancer",
    avatarUrl: "/demo-avatars/zainab-musa.svg",
    category: "Trade",
    location: "Abuja, Nigeria",
    bio: "Sample local trader helping customers source household goods and market supplies.",
    skills: ["Market Sourcing", "Household Goods", "Local Trade"],
    languages: ["English", "Hausa"],
  },
  {
    userId: "demo:service-esi",
    name: "Esi Baah",
    role: "freelancer",
    avatarUrl: "/demo-avatars/esi-baah.svg",
    category: "Electrical",
    location: "Accra, Ghana",
    bio: "Sample electrician offering residential wiring checks, light installation, and minor repairs.",
    skills: ["Electrical Repairs", "Lighting", "Safety Checks"],
    languages: ["English", "Twi"],
  },
];

const clientProfiles = [
  {
    userId: "demo:client-nova",
    name: "Nova Care Labs",
    role: "client",
    category: "Consulting",
    location: "Nairobi, Kenya",
    companyName: "Nova Care Labs",
    companySize: "11-50",
    industry: "Health Technology",
  },
  {
    userId: "demo:client-kente",
    name: "Kente Market",
    role: "client",
    category: "Business",
    location: "Accra, Ghana",
    companyName: "Kente Market",
    companySize: "2-10",
    industry: "E-commerce",
  },
  {
    userId: "demo:client-green",
    name: "GreenGrid Energy",
    role: "client",
    category: "Engineering & Architecture",
    location: "Lagos, Nigeria",
    companyName: "GreenGrid Energy",
    companySize: "51-200",
    industry: "Clean Energy",
  },
  {
    userId: "demo:client-lumina",
    name: "Lumina Learning",
    role: "client",
    category: "Education",
    location: "Johannesburg, South Africa",
    companyName: "Lumina Learning",
    companySize: "11-50",
    industry: "Education Technology",
  },
  {
    userId: "demo:client-moyo",
    name: "Moyo Finance",
    role: "client",
    category: "Finance & Accounting",
    location: "Nairobi, Kenya",
    companyName: "Moyo Finance",
    companySize: "51-200",
    industry: "Financial Services",
  },
];

async function insertMissingProfiles() {
  const userIds = [
    ...freelancerProfiles.map((profile) => profile.userId),
    ...localServiceProfiles.map((profile) => profile.userId),
    ...clientProfiles.map((profile) => profile.userId),
  ];
  const existingProfiles = await db
    .select({ userId: profilesTable.userId })
    .from(profilesTable);
  const existingUserIds = new Set(
    existingProfiles.map((profile) => profile.userId),
  );
  const freelancerRowsToInsert = freelancerProfiles.filter(
    (profile) => !existingUserIds.has(profile.userId),
  );
  const localServiceRowsToInsert = localServiceProfiles.filter(
    (profile) => !existingUserIds.has(profile.userId),
  );
  const clientRowsToInsert = clientProfiles.filter(
    (profile) => !existingUserIds.has(profile.userId),
  );

  const freelancerRows = freelancerRowsToInsert.length
    ? await db
        .insert(profilesTable)
        .values(freelancerRowsToInsert)
        .returning({ id: profilesTable.id, userId: profilesTable.userId })
    : [];
  const localServiceRows = localServiceRowsToInsert.length
    ? await db
        .insert(profilesTable)
        .values(localServiceRowsToInsert)
        .returning({ id: profilesTable.id, userId: profilesTable.userId })
    : [];
  await Promise.all(
    localServiceProfiles.map((profile) =>
      db
        .update(profilesTable)
        .set({ avatarUrl: profile.avatarUrl })
        .where(eq(profilesTable.userId, profile.userId)),
    ),
  );
  const clientRows = clientRowsToInsert.length
    ? await db
        .insert(profilesTable)
        .values(clientRowsToInsert)
        .returning({ id: profilesTable.id, userId: profilesTable.userId })
    : [];
  const allRows = await db
    .select({ id: profilesTable.id, userId: profilesTable.userId })
    .from(profilesTable);

  return {
    freelancerRows,
    localServiceRows,
    clientRows,
    allRows,
  };
}

async function seedMarketplace() {
  const { freelancerRows, localServiceRows, clientRows, allRows } =
    await insertMissingProfiles();
  const clientIdByUser = new Map(allRows.map((row) => [row.userId, row.id]));

  const demoJobs = [
    {
      title: "[Demo] Build a patient appointment portal",
      description:
        "Nova Care Labs needs a responsive scheduling portal for patients and clinic staff, including availability, booking, reminders, and an accessible admin dashboard.",
      category: "Software Development",
      skills: ["React", "Node.js", "PostgreSQL"],
      budgetMin: 15000,
      budgetMax: 26000,
      budgetType: "fixed",
      location: "Nairobi, Kenya",
      remote: true,
      status: "open",
      clientId: clientIdByUser.get("demo:client-nova")!,
    },
    {
      title: "[Demo] Refresh an African market brand identity",
      description:
        "Create a distinctive identity system for Kente Market, including a logo, color system, typography, packaging direction, and social launch assets.",
      category: "Design & Creative",
      skills: ["Brand Identity", "Figma", "Packaging"],
      budgetMin: 6500,
      budgetMax: 12000,
      budgetType: "fixed",
      location: "Accra, Ghana",
      remote: true,
      status: "open",
      clientId: clientIdByUser.get("demo:client-kente")!,
    },
    {
      title: "[Demo] Plan a six-month clean-energy growth campaign",
      description:
        "Design and manage a focused campaign for commercial solar services, with landing-page direction, channel strategy, reporting, and monthly optimization.",
      category: "Digital Marketing",
      skills: ["Growth Strategy", "SEO", "Meta Ads"],
      budgetMin: 400,
      budgetMax: 650,
      budgetType: "hourly",
      location: "Lagos, Nigeria",
      remote: true,
      status: "open",
      clientId: clientIdByUser.get("demo:client-green")!,
    },
    {
      title: "[Demo] Build a student progress analytics dashboard",
      description:
        "Lumina Learning needs an executive dashboard that summarizes enrollment, attendance, learner progress, and at-risk cohorts from several course datasets.",
      category: "Data Science",
      skills: ["Python", "SQL", "Power BI"],
      budgetMin: 9000,
      budgetMax: 18000,
      budgetType: "fixed",
      location: "Johannesburg, South Africa",
      remote: true,
      status: "open",
      clientId: clientIdByUser.get("demo:client-lumina")!,
    },
    {
      title: "[Demo] Rewrite financial onboarding and help content",
      description:
        "Improve the language across Moyo Finance onboarding, loan explanations, notifications, and help-center articles while maintaining clarity and compliance.",
      category: "Writing & Content",
      skills: ["UX Writing", "Editing", "Fintech"],
      budgetMin: 7000,
      budgetMax: 14000,
      budgetType: "fixed",
      location: "Nairobi, Kenya",
      remote: true,
      status: "open",
      clientId: clientIdByUser.get("demo:client-moyo")!,
    },
  ];

  const existingTitles = await db
    .select({ title: jobsTable.title })
    .from(jobsTable);
  const titles = new Set(existingTitles.map((row) => row.title));
  const jobsToInsert = demoJobs.filter((job) => !titles.has(job.title));

  if (jobsToInsert.length > 0) {
    await db.insert(jobsTable).values(jobsToInsert);
  }

  const demoServices: (typeof servicesTable.$inferInsert)[] = [
    {
      userId: "demo:service-akosua",
      title: "Custom tailoring and clothing alterations",
      category: "Tailoring & Fashion",
      description:
        "Sample listing for made-to-measure clothing, traditional occasion outfits, and careful garment alterations in Accra.",
      pricingType: "contact_for_quote",
      baseRate: null,
      region: "Greater Accra",
      city: "Accra",
      phoneNumber: "",
      whatsappNumber: "",
    },
    {
      userId: "demo:service-kwame",
      title: "Home plumbing repairs and fixture installation",
      category: "Plumbing",
      description:
        "Sample listing for household leak repairs, tap replacements, drain checks, and installation of basic bathroom fixtures in Kumasi.",
      pricingType: "hourly",
      baseRate: 180,
      region: "Ashanti",
      city: "Kumasi",
      phoneNumber: "",
      whatsappNumber: "",
    },
    {
      userId: "demo:service-chinedu",
      title: "Vehicle diagnostics and routine repairs",
      category: "Repairs & Maintenance",
      description:
        "Sample listing for vehicle inspections, basic diagnostics, routine servicing, and general repair enquiries in Lagos.",
      pricingType: "contact_for_quote",
      baseRate: null,
      region: "Lagos State",
      city: "Lagos",
      phoneNumber: "",
      whatsappNumber: "",
    },
    {
      userId: "demo:service-zainab",
      title: "Local market sourcing and household supplies",
      category: "Trade",
      description:
        "Sample listing for sourcing household goods and small-batch market supplies for customers in Abuja.",
      pricingType: "contact_for_quote",
      baseRate: null,
      region: "Federal Capital Territory",
      city: "Abuja",
      phoneNumber: "",
      whatsappNumber: "",
    },
    {
      userId: "demo:service-esi",
      title: "Residential electrical checks and lighting",
      category: "Electrical",
      description:
        "Sample listing for lighting installation, basic residential electrical checks, and minor repairs in Accra.",
      pricingType: "contact_for_quote",
      baseRate: null,
      region: "Greater Accra",
      city: "Accra",
      phoneNumber: "",
      whatsappNumber: "",
    },
  ];
  const existingDemoServices = await db
    .select({ title: servicesTable.title })
    .from(servicesTable)
    .where(like(servicesTable.userId, "demo:%"));
  const existingDemoServiceTitles = new Set(
    existingDemoServices.map((service) => service.title),
  );
  const servicesToInsert = demoServices.filter(
    (service) => !existingDemoServiceTitles.has(service.title),
  );

  if (servicesToInsert.length > 0) {
    await db.insert(servicesTable).values(servicesToInsert);
  }

  console.log(
    `Seeded ${freelancerRows.length} demo freelancers, ${localServiceRows.length} local-service profiles, and ${clientRows.length} demo clients.`,
  );
  console.log(
    `Inserted ${jobsToInsert.length} new demo jobs; ${demoJobs.length - jobsToInsert.length} already existed.`,
  );
  console.log(
    `Inserted ${servicesToInsert.length} sample local services; ${demoServices.length - servicesToInsert.length} already existed.`,
  );
}

await seedMarketplace();
