import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Business, Category, BusinessTag, OpeningHours, GoogleReview } from "@/types/business";

interface DbBusiness {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  address: string;
  town: string;
  phone: string | null;
  website: string | null;
  instagram: string | null;
  email: string | null;
  image: string;
  featured: boolean;
  tripadvisor_rating: number | null;
  tripadvisor_url: string | null;
  google_rating: number | null;
  google_reviews_url: string | null;
  tags: string[] | null;
  views: number;
  created_at: string;
  updated_at: string;
  opening_hours: OpeningHours | null;
  verified: boolean;
  google_place_id?: string | null;
  google_maps_url?: string | null;
  review_count?: number | null;
  google_reviews?: unknown;
  google_photo_url?: string | null;
  google_last_synced_at?: string | null;
  logo_url?: string | null;
  facebook_url?: string | null;
  tiktok_url?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  gallery?: unknown;
  offers?: string | null;
  plan?: string | null;
  plan_interval?: string | null;
  plan_status?: string | null;
  is_founding_member?: boolean | null;
  plan_current_period_end?: string | null;
  plan_override?: boolean | null;
}

const mapDbToBusiness = (db: DbBusiness): Business => ({
  id: db.id,
  name: db.name,
  slug: db.slug,
  category: db.category as Category,
  description: db.description,
  address: db.address,
  phone: db.phone || undefined,
  website: db.website || undefined,
  instagram: db.instagram || undefined,
  email: db.email || undefined,
  image: db.image,
  featured: db.featured,
  tripadvisorRating: db.tripadvisor_rating || undefined,
  tripadvisorUrl: db.tripadvisor_url || undefined,
  googleRating: db.google_rating || undefined,
  googleReviewsUrl: db.google_reviews_url || undefined,
  tags: (db.tags as BusinessTag[]) || undefined,
  views: db.views,
  createdAt: db.created_at.split('T')[0],
  openingHours: db.opening_hours || undefined,
  verified: db.verified,
  town: db.town,
  googlePlaceId: db.google_place_id || undefined,
  googleMapsUrl: db.google_maps_url || undefined,
  reviewCount: db.review_count ?? undefined,
  googleReviews: Array.isArray(db.google_reviews) ? (db.google_reviews as GoogleReview[]) : undefined,
  googlePhotoUrl: db.google_photo_url || undefined,
  googleLastSyncedAt: db.google_last_synced_at || undefined,
  logoUrl: db.logo_url || undefined,
  facebookUrl: db.facebook_url || undefined,
  tiktokUrl: db.tiktok_url || undefined,
  latitude: db.latitude ?? undefined,
  longitude: db.longitude ?? undefined,
  gallery: Array.isArray(db.gallery) ? (db.gallery as unknown[]).filter((u): u is string => typeof u === "string") : undefined,
  offers: db.offers || undefined,
  plan: (db.plan as Business["plan"]) || "free",
  planInterval: (db.plan_interval as Business["planInterval"]) || undefined,
  planStatus: db.plan_status || undefined,
  isFoundingMember: !!db.is_founding_member,
  planCurrentPeriodEnd: db.plan_current_period_end || undefined,
  planOverride: !!db.plan_override,
});

export { mapDbToBusiness };

export const useBusinesses = (town?: string) => {
  return useQuery({
    queryKey: ["businesses", town],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*");
      if (town) {
        query = query.eq("town", town);
      }
      const { data, error } = await query
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export const useFeaturedBusinesses = (town?: string) => {
  return useQuery({
    queryKey: ["businesses", "featured", town],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*").eq("plan", "spotlight");
      if (town) {
        query = query.eq("town", town);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export const useTrendingBusinesses = (town?: string, limit: number = 6) => {
  return useQuery({
    queryKey: ["businesses", "trending", town, limit],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*").order("views", { ascending: false }).limit(limit);
      if (town) {
        query = query.eq("town", town);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export const useLatestBusinesses = (town?: string, limit: number = 6) => {
  return useQuery({
    queryKey: ["businesses", "latest", town, limit],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*").order("created_at", { ascending: false }).limit(limit);
      if (town) {
        query = query.eq("town", town);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export const useBusinessesByCategory = (category: Category, town?: string) => {
  return useQuery({
    queryKey: ["businesses", "category", category, town],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*").eq("category", category as any);
      if (town) {
        query = query.eq("town", town);
      }
      const { data, error } = await query.order("name");
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export const useBusinessBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["business", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("businesses")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return mapDbToBusiness(data as DbBusiness);
    },
    enabled: !!slug,
  });
};

export const useBusinessesByTag = (tag: string, town?: string, limit?: number) => {
  return useQuery({
    queryKey: ["businesses", "tag", tag, town, limit],
    queryFn: async () => {
      let query = supabase.from("businesses").select("*").contains("tags", [tag]);
      if (town) {
        query = query.eq("town", town);
      }
      if (limit) {
        query = query.limit(limit);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data as DbBusiness[]).map(mapDbToBusiness);
    },
  });
};

export interface CreateBusinessInput {
  name: string;
  slug: string;
  category: Category;
  description: string;
  address: string;
  town: string;
  phone?: string;
  website?: string;
  instagram?: string;
  email?: string;
  image: string;
  featured?: boolean;
  tripadvisor_rating?: number;
  tripadvisor_url?: string;
  google_rating?: number;
  google_reviews_url?: string;
  tags?: BusinessTag[];
  opening_hours?: OpeningHours;
  verified?: boolean;
  logo_url?: string;
  facebook_url?: string;
  tiktok_url?: string;
  google_place_id?: string;
}

export const useCreateBusiness = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (business: CreateBusinessInput) => {
      const { data, error } = await supabase
        .from("businesses")
        .insert(
          {
            name: business.name,
            slug: business.slug,
            category: business.category as any,
            description: business.description,
            address: business.address,
            town: business.town,
            phone: business.phone || null,
            website: business.website || null,
            instagram: business.instagram || null,
            email: business.email || null,
            image: business.image,
            featured: business.featured || false,
            tripadvisor_rating: business.tripadvisor_rating || null,
            tripadvisor_url: business.tripadvisor_url || null,
            google_rating: business.google_rating || null,
            google_reviews_url: business.google_reviews_url || null,
            tags: business.tags || [],
            opening_hours: business.opening_hours || null,
            verified: business.verified || false,
            logo_url: business.logo_url || null,
            facebook_url: business.facebook_url || null,
            tiktok_url: business.tiktok_url || null,
            google_place_id: business.google_place_id || null,
          } as any
        )
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
};

export const useUpdateBusiness = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, ...business }: CreateBusinessInput & { id: string }) => {
      const { data, error } = await supabase
        .from("businesses")
        .update(
          {
            name: business.name,
            slug: business.slug,
            category: business.category as any,
            description: business.description,
            address: business.address,
            town: business.town,
            phone: business.phone || null,
            website: business.website || null,
            instagram: business.instagram || null,
            email: business.email || null,
            image: business.image,
            featured: business.featured || false,
            tripadvisor_rating: business.tripadvisor_rating || null,
            tripadvisor_url: business.tripadvisor_url || null,
            google_rating: business.google_rating || null,
            google_reviews_url: business.google_reviews_url || null,
            tags: business.tags || [],
            opening_hours: business.opening_hours || null,
            verified: business.verified || false,
            logo_url: business.logo_url || null,
            facebook_url: business.facebook_url || null,
            tiktok_url: business.tiktok_url || null,
            google_place_id: business.google_place_id || null,
          } as any
        )
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
};

export const useDeleteBusiness = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("businesses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
};

export const useBusinessCount = (town?: string) => {
  return useQuery({
    queryKey: ["businesses", "count", town],
    queryFn: async () => {
      let query = supabase.from("businesses").select("id", { count: "exact", head: true });
      if (town) query = query.eq("town", town);
      const { count, error } = await query;
      if (error) throw error;
      return count ?? 0;
    },
  });
};

/** Number of listings per category for a town (public site hides empty categories). */
export const useCategoryCounts = (town?: string) => {
  return useQuery({
    queryKey: ["businesses", "category-counts", town],
    queryFn: async () => {
      let query = supabase.from("businesses").select("category");
      if (town) query = query.eq("town", town);
      const { data, error } = await query.limit(5000);
      if (error) throw error;
      const counts: Record<string, number> = {};
      for (const row of data ?? []) counts[row.category] = (counts[row.category] ?? 0) + 1;
      return counts;
    },
  });
};

/** Founding members so far (real DB count) — drives "X of 25 founding places left". */
export const useFoundingCount = () =>
  useQuery({
    queryKey: ["founding-count"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("founding_member_count");
      if (error) throw error;
      return (data as number) ?? 0;
    },
  });

/** Admin: manual plan override for comps/testing. */
export const useSetBusinessPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, plan, isFoundingMember }: { id: string; plan: "free" | "local" | "spotlight"; isFoundingMember: boolean }) => {
      const { error } = await supabase
        .from("businesses")
        .update({
          plan,
          plan_override: plan !== "free",
          plan_status: plan === "free" ? null : "manual",
          is_founding_member: isFoundingMember,
          featured: plan === "spotlight",
          ...(plan !== "free" ? { verified: true } : {}),
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["businesses"] }),
  });
};
