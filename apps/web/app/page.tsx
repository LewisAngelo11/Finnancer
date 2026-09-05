"use client";

import { useCallback, useState } from "react";
import { Navbar } from "../components/navbar";
import { Hero } from "../components/hero";
import { Logos } from "../components/logos";
import { Features } from "../components/features";
import { Stats } from "../components/stats";
import { HowItWorks } from "../components/how-it-works";
import { Pricing } from "../components/pricing";
import { CTA } from "../components/cta";
import { Footer } from "../components/footer";
import { LoginModal } from "../components/login-modal";
import { RegisterModal } from "../components/register-modal";

export default function Home() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);
  const openRegister = useCallback(() => setRegisterOpen(true), []);
  const closeRegister = useCallback(() => setRegisterOpen(false), []);

  const switchToRegister = useCallback(() => {
    setLoginOpen(false);
    setRegisterOpen(true);
  }, []);

  const switchToLogin = useCallback(() => {
    setRegisterOpen(false);
    setLoginOpen(true);
  }, []);

  return (
    <main>
      <Navbar onLogin={openLogin} />
      <Hero onLogin={openLogin} />
      <Logos />
      <Features />
      <Stats />
      <HowItWorks />
      <Pricing onSignup={openRegister} />
      <CTA />
      <Footer />

      <LoginModal
        open={loginOpen}
        onClose={closeLogin}
        onSwitchToRegister={switchToRegister}
      />
      <RegisterModal
        open={registerOpen}
        onClose={closeRegister}
        onSwitchToLogin={switchToLogin}
      />
    </main>
  );
}