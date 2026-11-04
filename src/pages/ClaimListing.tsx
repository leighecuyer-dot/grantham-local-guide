import { Link, useParams } from "react-router-dom";
import Layout from "@/components/Layout";
import SEOHead from "@/components/SEOHead";
import ListingForm from "@/components/ListingForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessBySlug } from "@/hooks/useBusinesses";
import { useTown } from "@/contexts/TownContext";

const ClaimListing = () => {
  const { slug } = useParams<{ slug: string }>();
  const { townSlug } = useTown();
  const { data: business, isLoading } = useBusinessBySlug(slug || "");

  return (
    <Layout>
      <SEOHead title="Claim your listing | Discover Local" description="Claim your business listing on Discover Local." />
      <section className="section-padding">
        <div className="container max-w-3xl">
          {isLoading ? (
            <Skeleton className="h-40 w-full rounded-3xl" />
          ) : !business ? (
            <div className="text-center">
              <h1 className="text-3xl mb-4">Listing not found</h1>
              <Button asChild className="rounded-full"><Link to={`/${townSlug}/add-listing`}>Add a new listing instead</Link></Button>
            </div>
          ) : (
            <>
              <p className="eyebrow mb-3">Claim this listing</p>
              <h1 className="text-4xl md:text-5xl mb-4">{business.name}</h1>
              <p className="text-lg text-muted-foreground mb-10">
                Own or manage {business.name}? Claim the listing so you can keep details, photos and offers up to date. Correct anything below that's out of date.
              </p>
              <ListingForm
                mode="claim"
                businessId={business.id}
                defaults={{
                  business_name: business.name,
                  address: business.address ?? "",
                  phone: business.phone ?? "",
                  website: business.website ?? "",
                  email: business.email ?? "",
                  facebook: business.facebookUrl ?? "",
                  instagram: business.instagram ?? "",
                }}
              />
            </>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default ClaimListing;
