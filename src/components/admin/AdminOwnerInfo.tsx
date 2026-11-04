import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Admin-only: owner contact from the private business_owners table (one cached query for the whole list). */
export const useBusinessOwners = () =>
  useQuery({
    queryKey: ["business-owners"],
    queryFn: async () => {
      const { data, error } = await supabase.from("business_owners").select("business_id, owner_name, owner_email, owner_phone, claimed_at");
      if (error) throw error;
      return new Map((data ?? []).map((o) => [o.business_id, o]));
    },
  });

const AdminOwnerInfo = ({ businessId }: { businessId: string }) => {
  const { data } = useBusinessOwners();
  const o = data?.get(businessId);
  if (!o) return null;
  return (
    <p className="text-xs text-muted-foreground">
      Owner: {[o.owner_name, o.owner_email, o.owner_phone].filter(Boolean).join(" · ")}
    </p>
  );
};

export default AdminOwnerInfo;
