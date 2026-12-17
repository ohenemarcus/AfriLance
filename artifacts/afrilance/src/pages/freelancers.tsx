import { useState } from "react";
import { Link } from "wouter";
import { useListFreelancers, getListFreelancersQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SkillBadge } from "@/components/SkillBadge";
import { StarRating } from "@/components/StarRating";
import { UserAvatar } from "@/components/UserAvatar";
import { CurrencyAmount } from "@/components/CurrencyDisplay";
import { useDebounce } from "@/hooks/useDebounce";

const CATEGORIES = [
  "Software Development", "Design & Creative", "Writing & Content",
  "Digital Marketing", "Data Science", "Video & Animation",
  "Music & Audio", "Business", "Engineering & Architecture",
  "Legal", "Finance & Accounting", "Customer Service", "Consulting",
];

const PAGE_SIZE = 12;

function VerifiedBadge() {
  return (
    <span title="Verified Freelancer" className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-1.5 py-0.5">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
      Verified
    </span>
  );
}

function TopRatedBadge() {
  return (
    <span title="Top Rated Freelancer" className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5">
      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      Top Rated
    </span>
  );
}

export { VerifiedBadge, TopRatedBadge };

export default function FreelancersPage() {
  const initialCategory = new URLSearchParams(window.location.search).get("category") ?? "";
  const [filters, setFilters] = useState({
    category: initialCategory,
    search: "",
    skill: "",
    location: "",
    minRate: "",
    maxRate: "",
    minFixedRate: "",    // ← ADD
    maxFixedRate: "",
  });
  const [page, setPage] = useState(0);

  const debouncedSearch = useDebounce(filters.search, 400);
  const debouncedSkill = useDebounce(filters.skill, 400);
  const debouncedLocation = useDebounce(filters.location, 400);

  const queryParams = {
    ...(filters.category ? { category: filters.category } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(debouncedSkill ? { skill: debouncedSkill } : {}),
    ...(debouncedLocation ? { location: debouncedLocation } : {}),
    ...(filters.minRate ? { minRate: parseFloat(filters.minRate) } : {}),
    ...(filters.maxRate ? { maxRate: parseFloat(filters.maxRate) } : {}),
    ...(filters.minFixedRate ? { minFixedRate: parseFloat(filters.minFixedRate) } : {}),   // ← ADD
    ...(filters.maxFixedRate ? { maxFixedRate: parseFloat(filters.maxFixedRate) } : {}),
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  };

  const { data, isLoading } = useListFreelancers(queryParams, {
    query: { queryKey: getListFreelancersQueryKey(queryParams) },
  });

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  const isDebouncing =
    debouncedSearch !== filters.search ||
    debouncedSkill !== filters.skill ||
    debouncedLocation !== filters.location;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Find Talent</h1>
        <p className="text-muted-foreground text-sm">Discover skilled African freelancers for your projects</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters */}
        <aside className="lg:col-span-1">
          <div className="bg-card border border-border rounded-xl p-5 space-y-5 sticky top-20">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => { setFilters((f) => ({ ...f, category: e.target.value })); setPage(0); }}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              >
                <option value="">All categories</option>
                {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Search</label>
              <div className="relative">
                <input
                  type="search"
                  value={filters.search}
                  onChange={(e) => { setFilters((f) => ({ ...f, search: e.target.value })); setPage(0); }}
                  placeholder="Search freelancers..."
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary pr-8"
                />
                {filters.search && debouncedSearch !== filters.search && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Skill</label>
              <div className="relative">
                <input
                  type="text"
                  value={filters.skill}
                  onChange={(e) => { setFilters((f) => ({ ...f, skill: e.target.value })); setPage(0); }}
                  placeholder="e.g. React"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary pr-8"
                />
                {filters.skill && debouncedSkill !== filters.skill && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Location</label>
              <div className="relative">
                <input
                  type="text"
                  value={filters.location}
                  onChange={(e) => { setFilters((f) => ({ ...f, location: e.target.value })); setPage(0); }}
                  placeholder="e.g. Lagos"
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary pr-8"
                />
                {filters.location && debouncedLocation !== filters.location && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2">
                    <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Hourly Rate (GHS/hr)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={filters.minRate}
                  onChange={(e) => { setFilters((f) => ({ ...f, minRate: e.target.value })); setPage(0); }}
                  placeholder="Min"
                  className="w-1/2 px-2 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <input
                  type="number"
                  value={filters.maxRate}
                  onChange={(e) => { setFilters((f) => ({ ...f, maxRate: e.target.value })); setPage(0); }}
                  placeholder="Max"
                  className="w-1/2 px-2 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
                        <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Fixed Project Rate (GHS)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={filters.minFixedRate}
                  onChange={(e) => { setFilters((f) => ({ ...f, minFixedRate: e.target.value })); setPage(0); }}
                  placeholder="Min"
                  className="w-1/2 px-2 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <input
                  type="number"
                  value={filters.maxFixedRate}
                  onChange={(e) => { setFilters((f) => ({ ...f, maxFixedRate: e.target.value })); setPage(0); }}
                  placeholder="Max"
                  className="w-1/2 px-2 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
            <button
              onClick={() => { setFilters({ category: "", search: "", skill: "", location: "", minRate: "", maxRate: "", minFixedRate: "", maxFixedRate: "" }); setPage(0); }}
              className="w-full py-2 text-sm text-muted-foreground border border-border rounded-lg hover:bg-muted transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Freelancer grid */}
        <div className="lg:col-span-3">
          {isLoading || isDebouncing ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
            </div>
          ) : data?.freelancers.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border rounded-xl">
              <svg className="w-12 h-12 text-muted-foreground mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-muted-foreground font-medium">No freelancers found</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">{data?.total ?? 0} freelancers found</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
                {data?.freelancers.map((f) => (
                  <Link
                    key={f.id}
                    to={`/freelancers/${f.id}`}
                    aria-label={`View ${f.name}'s profile`}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <div className="flex items-start gap-4">
                      <UserAvatar name={f.name} avatarUrl={f.avatarUrl} size="xl" />
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-lg font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
                          {f.name}
                        </h2>
                        {f.category && (
                          <p className="mt-1 truncate text-sm font-medium text-muted-foreground">{f.category}</p>
                        )}
                        {f.location && (
                          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                            <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            <span className="truncate">{f.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {(f.isVerified || f.isTopRated) && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {f.isVerified && <VerifiedBadge />}
                        {f.isTopRated && <TopRatedBadge />}
                      </div>
                    )}

                    <p className="mt-4 min-h-16 text-sm leading-6 text-muted-foreground line-clamp-3">
                      {f.bio?.trim() || "This freelancer hasn't added a bio yet."}
                    </p>

                    <div className="mt-4 flex min-h-8 flex-wrap content-start gap-2">
                      {f.skills.slice(0, 3).map((s) => (
                        <SkillBadge key={s} skill={s} className="px-2.5 py-1 text-sm" />
                      ))}
                      {f.skills.length > 3 && (
                        <span className="self-center text-sm text-muted-foreground">+{f.skills.length - 3}</span>
                      )}
                    </div>

                    <div className="mt-auto">
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                        {f.avgRating != null ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <StarRating rating={f.avgRating} size="md" />
                            <span className="text-sm text-muted-foreground">
                              {f.totalReviews} {f.totalReviews === 1 ? "review" : "reviews"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            {f.totalReviews > 0
                              ? `${f.totalReviews} ${f.totalReviews === 1 ? "review" : "reviews"}`
                              : "No reviews yet"}
                          </span>
                        )}
                        <div className="flex flex-wrap items-end justify-end gap-x-4 gap-y-2">
                          {f.hourlyRate != null && (
                            <span className="flex flex-col items-end gap-1">
                              <span className="text-xs font-medium text-muted-foreground">Hourly rate</span>
                              <CurrencyAmount amount={f.hourlyRate} suffix="/hr" className="text-right text-base font-semibold text-primary" />
                            </span>
                          )}
                          {f.fixedRate != null && (
                            <span className="flex flex-col items-end gap-1">
                              <span className="text-xs font-medium text-muted-foreground">Fixed project</span>
                              <CurrencyAmount amount={f.fixedRate} className="text-right text-base font-semibold text-emerald-700" />
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
                        View profile
                        <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="px-3 py-1.5 text-sm border border-border rounded-lg disabled:opacity-40 hover:bg-muted transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted-foreground">Page {page + 1} of {totalPages}</span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="px-3 py-1.5 text-sm border border-border rounded-lg disabled:opacity-40 hover:bg-muted transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
