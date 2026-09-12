"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IncomeView } from "./income-view";
import { IncomeForm } from "./income-form";

export function IncomesPage() {
  const [view, setView] = useState<"lista" | "formulario">("lista");

  return (
    <AnimatePresence mode="wait" initial={false}>
      {view === "lista" ? (
        <motion.div
          key="lista"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <IncomeView onNewIncome={() => setView("formulario")} />
        </motion.div>
      ) : (
        <motion.div
          key="formulario"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <IncomeForm onCancel={() => setView("lista")} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}