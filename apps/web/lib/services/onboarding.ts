import type { Plan, Scope } from "@/lib/recommend-plan";
import { apiRequest } from "@/lib/services/api";

export type CompleteOnboardingInput = {
  scope: Scope;
  personalDetail: number | null;
  businessDetail: number | null;
  teamSize: number | null;
  recommendedPlan: Plan;
  selectedPlan: Plan;
  financialSpaceName: string;
  financialSpaceType: "personal" | "business";
};

export function completeOnboarding(input: CompleteOnboardingInput) {
  return apiRequest<{ completed: boolean; financialSpaceId: string }>(
    "/api/onboarding",
    { method: "POST", body: input },
    "No se pudo completar el onboarding.",
  );
}
