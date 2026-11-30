"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IncomeView } from "./income-view";
import { IncomeForm } from "./income-form";
import { FrequentTransactionForm } from "./frequent-transaction-form";

type IncomesView = "lista" | "formulario" | "frecuente";

export function IncomesPage() {
  const [view, setView] = useState<IncomesView>("lista");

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
      ) : view === "formulario" ? (
        <motion.div
          key="formulario"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <IncomeForm
            onCancel={() => setView("lista")}
            onCreateFrequent={() => setView("frecuente")}
          />
        </motion.div>
      ) : (
        <motion.div
          key="frecuente"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <FrequentTransactionForm
            kind="income"
            onCancel={() => setView("formulario")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
