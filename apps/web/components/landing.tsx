"use client";

import { useState } from "react";
import { Navbar } from "./navbar";
import { Hero } from "./hero";
import { Logos } from "./logos";
import { Features } from "./features";
import { Philosophy } from "./philosophy";
import { HowItWorks } from "./how-it-works";
import { Pricing } from "./pricing";
import { CTA } from "./cta";
import { Footer } from "./footer";
import { LoginModal } from "./login-modal";
import { RegisterModal } from "./register-modal";
import { type ModalOrigin } from "./auth-modal-shell";
import { hasLocalSession } from "@/lib/session";

export function Landing({ initialHasSession }: { initialHasSession: boolean }) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [loginOrigin, setLoginOrigin] = useState<ModalOrigin | null>(null);
  const [registerOrigin, setRegisterOrigin] = useState<ModalOrigin | null>(null);
  const [hasSession] = useState(() => initialHasSession || hasLocalSession());

  const openLogin = (origin: ModalOrigin | null) => {
    setLoginOrigin(origin);
    setLoginOpen(true);
  };
  const closeLogin = () => setLoginOpen(false);
  const openRegister = (origin: ModalOrigin | null) => {
    setRegisterOrigin(origin);
    setRegisterOpen(true);
  };
  const closeRegister = () => setRegisterOpen(false);

  const switchToRegister = () => {
    setLoginOpen(false);
    setRegisterOrigin(loginOrigin);
    setRegisterOpen(true);
  };

  const switchToLogin = () => {
    setRegisterOpen(false);
    setLoginOrigin(registerOrigin);
    setLoginOpen(true);
  };

  return (
    <main>
      <Navbar hasSession={hasSession} />
      <Hero onLogin={openLogin} hasSession={hasSession} />
      <Logos />
      <Features />
      <Philosophy />
      <HowItWorks />
      <Pricing onSignup={openRegister} hasSession={hasSession} />
      <CTA hasSession={hasSession} />
      <Footer />

      <LoginModal
        open={loginOpen}
        onClose={closeLogin}
        onSwitchToRegister={switchToRegister}
        origin={loginOrigin}
      />
      <RegisterModal
        open={registerOpen}
        onClose={closeRegister}
        onSwitchToLogin={switchToLogin}
        origin={registerOrigin}
      />
    </main>
  );
}