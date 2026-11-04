import { makeCategoryIcons, CATEGORY_DESCRIPTIONS } from "@/config/categories";
import { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, Filter, Star } from "lucide-react";
import Layout from "@/components/Layout";
import BusinessCard from "@/components/BusinessCard";
import SearchBar from "@/components/SearchBar";
import AdBanner from "@/components/AdBanner";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { getCategoryFromSlug, type Category as CategoryType } from "@/types/business";
import { useBusinessesByCategory } from "@/hooks/useBusinesses";
import { useTown } from "@/contexts/TownContext";
import { rankBusinesses, effectivePlan } from "@/lib/ranking";
import { Coffee, Utensils, Scissors, Sparkles, ShoppingBag, Wrench, Baby, Briefcase, Dumbbell, Trophy, Monitor, Hotel, Heart, Beer } from "lucide-react";

const categoryIcons = makeCategoryIcons("w-6 h-6");

const categoryDescriptions = CATEGORY_DESCRIPTIONS;

type RatingFilter = "all" | "4plus";

const Category = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = getCategoryFromSlug(slug || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const { town, townSlug } = useTown();
  
  const { data: allBusinesses = [], isLoading } = useBusinessesByCategory(category || "Café", town.slug);

  if (!category) {
    return (
      <Layout>
        <div className="container py-20 text-center">
          <h1 className="font-display text-3xl font-bold text-foreground mb-4">
            Category Not Found
          </h1>
          <p className="text-muted-foreground mb-8">
            Sorry, we couldn't find that category.
          </p>
          <Button asChild>
            <Link to={`/${townSlug}/categories`}>Browse All Categories</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const filteredBusinesses = useMemo(() => {
    let result = rankBusinesses(allBusinesses);

    if (showFeaturedOnly) {
      result = result.filter(b => effectivePlan(b) !== "free");
    }

    if (ratingFilter === "4plus") {
      result = result.filter(b => 
        (b.googleRating && b.googleRating >= 4) || 
        (b.tripadvisorRating && b.tripadvisorRating >= 4)
      );
    }
    
    if (!searchQuery.trim()) return result;
    
    const query = searchQuery.toLowerCase();
    return result.filter(
      (business) =>
        business.name.toLowerCase().includes(query) ||
        business.description.toLowerCase().includes(query) ||
        business.address.toLowerCase().includes(query)
    );
  }, [allBusinesses, searchQuery, showFeaturedOnly, ratingFilter]);

  const featuredCount = allBusinesses.filter((b) => effectivePlan(b) !== "free").length;
  const highRatedCount = allBusinesses.filter(b => 
    (b.googleRating && b.googleRating >= 4) || (b.tripadvisorRating && b.tripadvisorRating >= 4)
  ).length;

  return (
    <Layout>
      <SEOHead
        title={`Best ${category} in ${town.name} | Discover Local`}
        description={`${categoryDescriptions[category]} in ${town.name}. Browse ${allBusinesses.length} local businesses.`}
        keywords={`${category.toLowerCase()}, ${town.name}, local businesses, ${town.name} ${category.toLowerCase()}`}
      />
      {/* Hero */}
      <section className="bg-gradient-to-b from-secondary to-background py-14 md:py-20">
        <div className="container text-center">
          <Button asChild variant="ghost" size="sm" className="mb-6">
            <Link to={`/${townSlug}/categories`}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              All Categories
            </Link>
          </Button>
          
          <div className="flex items-center justify-center gap-4 mb-4 opacity-0 animate-fade-in-down">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary">
              {categoryIcons[category]}
            </div>
          </div>
          
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            {category} in {town.name}
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8 opacity-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            {categoryDescriptions[category]}.{allBusinesses.length > 0 && ` Browse ${allBusinesses.length} local ${allBusinesses.length === 1 ? "business" : "businesses"} below.`}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-xl mx-auto opacity-0 animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <SearchBar
              onSearch={setSearchQuery}
              placeholder={`Search ${category.toLowerCase()}...`}
              className="flex-1"
            />
            <div className="flex gap-2 justify-center">
              {featuredCount > 0 && (
                <Button
                  variant={showFeaturedOnly ? "default" : "outline"}
                  size="sm"
                  onClick={() => setShowFeaturedOnly(!showFeaturedOnly)}
                  className="hover:scale-105 transition-transform"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Featured
                </Button>
              )}
              {highRatedCount > 0 && (
                <Button
                  variant={ratingFilter === "4plus" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRatingFilter(ratingFilter === "4plus" ? "all" : "4plus")}
                  className="hover:scale-105 transition-transform"
                >
                  <Star className="w-4 h-4 mr-2" />
                  4+ Stars
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Listings */}
      <section className="py-14 md:py-20">
        <div className="container">
          {filteredBusinesses.length === 0 ? (
            !searchQuery && !showFeaturedOnly && ratingFilter === "all" && !isLoading ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-border/70 bg-card px-6 py-12 text-center">
              <p className="eyebrow mb-3">Coming soon</p>
              <h2 className="text-2xl md:text-3xl mb-3">{category} in {town.name}</h2>
              <p className="text-muted-foreground mb-6">
                We haven't listed any {category.toLowerCase()} here yet. Run one, or know a great one? List it here.
              </p>
              <Button asChild className="rounded-full h-11 px-6">
                <Link to={`/${townSlug}/add-listing`}>List your business here</Link>
              </Button>
            </div>
            ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg mb-6">
                {searchQuery 
                  ? `No businesses found matching "${searchQuery}"`
                  : showFeaturedOnly
                  ? "No featured businesses in this category"
                  : "No businesses in this category yet. Be the first to list!"}
              </p>
              {!searchQuery && !showFeaturedOnly && (
                <Button asChild className="hover:scale-105 transition-transform">
                  <Link to={`/${townSlug}/add-listing`}>Add Your Business</Link>
                </Button>
              )}
            </div>
            )
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-8 text-center">
                Showing {filteredBusinesses.length} {filteredBusinesses.length === 1 ? "business" : "businesses"}
                {searchQuery && ` for "${searchQuery}"`}
                {showFeaturedOnly && " (featured only)"}
                {ratingFilter === "4plus" && " (4+ stars)"}
              </p>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBusinesses.map((business, index) => (
                  <div key={business.id} className="opacity-0 animate-fade-in-up" style={{ animationDelay: `${index * 0.08}s` }}>
                    <BusinessCard business={business} />
                  </div>
                ))}
              </div>
            </>
          )}
          
          {/* Ad Banner */}
          <div className="mt-12 flex justify-center">
            <AdBanner size="leaderboard" className="hidden md:flex" />
            <AdBanner size="rectangle" className="md:hidden" />
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Category;
