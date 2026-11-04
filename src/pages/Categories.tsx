import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/Layout";
import CategoryCard from "@/components/CategoryCard";
import BusinessCard, { BusinessGridSkeleton } from "@/components/BusinessCard";
import SearchBar from "@/components/SearchBar";
import LogoBanner from "@/components/LogoBanner";
import { CATEGORIES } from "@/types/business";
import { useTown } from "@/contexts/TownContext";
import { useBusinesses } from "@/hooks/useBusinesses";
import { rankSearchResults } from "@/lib/ranking";
import granthamSkyline from "@/assets/grantham-skyline.jpg";

const Categories = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const { town, townSlug } = useTown();

  const {
    data: allBusinesses = [],
    isLoading: businessesLoading,
    error: businessesError,
  } = useBusinesses(townSlug);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of allBusinesses) {
      counts[b.category] = (counts[b.category] ?? 0) + 1;
    }
    return counts;
  }, [allBusinesses]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;

    const query = searchQuery.toLowerCase();
    return rankSearchResults(allBusinesses.filter(
      (business) =>
        business.name.toLowerCase().includes(query) ||
        business.description.toLowerCase().includes(query) ||
        business.category.toLowerCase().includes(query) ||
        business.address.toLowerCase().includes(query)
    ));
  }, [allBusinesses, searchQuery]);

  return (
    <Layout>
      {/* Logo Banner */}
      <LogoBanner />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-secondary via-background to-background py-12 md:py-16">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${granthamSkyline})` }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />

        <div className="container relative z-10 text-center">
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Browse Categories
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Explore local businesses in {town.name} by category, or search for something specific.
          </p>
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search all businesses..."
            className="max-w-xl mx-auto"
            autoFocus={searchParams.get("focus") === "search"}
            defaultValue={initialSearch}
          />
        </div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-16">
        <div className="container">
          {businessesLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><BusinessGridSkeleton count={6} /></div>
          ) : businessesError ? (
            <p className="text-muted-foreground text-center py-8">
              Couldn’t load businesses. Please refresh and try again.
            </p>
          ) : searchResults ? (
            <>
              <h2 className="text-xl font-semibold text-foreground mb-6">
                {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for "{searchQuery}"
              </h2>
              {searchResults.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {searchResults.map((business) => (
                    <BusinessCard key={business.id} business={business} />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No businesses found. Try a different search term.
                </p>
              )}
            </>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.filter((c) => (categoryCounts[c] ?? 0) > 0).map((category) => (
                <CategoryCard
                  key={category}
                  category={category}
                  count={categoryCounts[category] ?? 0}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Categories;
