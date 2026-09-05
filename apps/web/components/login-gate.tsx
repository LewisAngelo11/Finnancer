"use client";

import { useState } from "react";
import { Navbar } from "./navbar";
import { Hero } from "./hero";
import { LoginModal } from "./login-modal";

export function LoginGate() {
  const [open, setOpen] = useState(false);

  const openLogin = () => setOpen(true);
  const closeLogin = () => setOpen(false);

  return (
    <>
      <Navbar onLogin={openLogin} />
      <Hero onLogin={openLogin} />
      <LoginModal open={open} onClose={closeLogin} />
    </>
  );
}