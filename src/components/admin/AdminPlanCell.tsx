import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useSetBusinessPlan } from "@/hooks/useBusinesses";
import { PLANS, type PlanTier } from "@/lib/stripe-config";
import type { Business } from "@/types/business";
import { toast } from "sonner";

/** Shows plan / status / founding and lets admins override the plan manually (comps, testing). */
const AdminPlanCell = ({ business }: { business: Business }) => {
  const setPlan = useSetBusinessPlan();
  const plan = (business.plan ?? "free") as PlanTier;

  const save = (next: PlanTier, founding = business.isFoundingMember ?? false) =>
    setPlan.mutate(
      { id: business.id, plan: next, isFoundingMember: founding },
      { onSuccess: () => toast.success(`${business.name}: ${PLANS[next].name}`), onError: (e) => toast.error((e as Error).message) },
    );

  return (
    <div className="flex min-w-[11rem] flex-col gap-1">
      <Select value={plan} onValueChange={(v) => save(v as PlanTier)} disabled={setPlan.isPending}>
        <SelectTrigger className="h-8 text-xs" aria-label={`Plan for ${business.name}`}><SelectValue /></SelectTrigger>
        <SelectContent>
          {(Object.keys(PLANS) as PlanTier[]).map((p) => <SelectItem key={p} value={p}>{PLANS[p].name}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
        <span>{business.planStatus ?? "—"}{business.planInterval ? ` · ${business.planInterval}ly` : ""}{business.planOverride ? " · manual" : ""}</span>
        {business.planCurrentPeriodEnd && <span>to {new Date(business.planCurrentPeriodEnd).toLocaleDateString("en-GB")}</span>}
        <label className="inline-flex items-center gap-1">
          <Checkbox className="h-3.5 w-3.5" checked={!!business.isFoundingMember} onCheckedChange={(c) => save(plan, !!c)} disabled={setPlan.isPending} />
          Founding
        </label>
      </div>
    </div>
  );
};

export default AdminPlanCell;
