import { LoginGate } from "../components/login-gate";
import { Logos } from "../components/logos";
import { Features } from "../components/features";
import { Stats } from "../components/stats";
import { HowItWorks } from "../components/how-it-works";
import { Pricing } from "../components/pricing";
import { CTA } from "../components/cta";
import { Footer } from "../components/footer";

export default function Home() {
  return (
    <main>
      <LoginGate />
      <Logos />
      <Features />
      <Stats />
      <HowItWorks />
      <Pricing />
      <CTA />
      <Footer />
    </main>
  );
}