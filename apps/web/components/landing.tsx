"use client";

import { useState } from "react";
import { Navbar } from "./navbar";
import { Hero } from "./hero";
import { Logos } from "./logos";
import { Features } from "./features";
import { Stats } from "./stats";
import { HowItWorks } from "./how-it-works";
import { Pricing } from "./pricing";
import { CTA } from "./cta";
import { Footer } from "./footer";
import { LoginModal } from "./login-modal";
import { RegisterModal } from "./register-modal";
import { hasLocalSession } from "@/lib/session";

export function Landing({ initialHasSession }: { initialHasSession: boolean }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [hasSession] = useState(() => initialHasSession || hasLocalSession());

  const openLogin = () => setLoginOpen(true);
  const closeLogin = () => setLoginOpen(false);
  const openRegister = () => setRegisterOpen(true);
  const closeRegister = () => setRegisterOpen(false);

  const switchToRegister = () => {
    setLoginOpen(false);
    setRegisterOpen(true);
  };

  const switchToLogin = () => {
    setRegisterOpen(false);
    setLoginOpen(true);
  };

  return (
    <main>
      <Navbar hasSession={hasSession} />
      <Hero onLogin={openLogin} hasSession={hasSession} />
      <Logos />
      <Features />
      <Stats />
      <HowItWorks />
      <Pricing onSignup={openRegister} hasSession={hasSession} />
      <CTA hasSession={hasSession} />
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