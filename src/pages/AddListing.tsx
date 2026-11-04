import Layout from "@/components/Layout";
import LogoBanner from "@/components/LogoBanner";
import SEOHead from "@/components/SEOHead";
import ListingForm from "@/components/ListingForm";
import { useTown } from "@/contexts/TownContext";

const AddListing = () => {
  const { town } = useTown();
  return (
    <Layout>
      <SEOHead title={`List your business in ${town.name} | Discover Local`} description={`Add your independent ${town.name} business to Discover Local — free.`} />
      <LogoBanner />
      <section className="section-padding">
        <div className="container max-w-3xl">
          <p className="eyebrow mb-3">Free listing</p>
          <h1 className="text-4xl md:text-5xl mb-4">List your business</h1>
          <p className="text-lg text-muted-foreground mb-10">
            Tell us about your {town.name} business. We review every submission by hand before it goes live.
          </p>
          <ListingForm mode="new" />
        </div>
      </section>
    </Layout>
  );
};

export default AddListing;
