import { DashboardPreview } from "./dashboard-preview";
import { SpotlightFrame } from "./spotlight-frame";

/** Vista previa del dashboard del hero, con las cuatro esquinas redondeadas. */
export function HeroDashboard() {
  return (
    <SpotlightFrame radiusClass="rounded-2xl">
      <DashboardPreview />
    </SpotlightFrame>
  );
}
