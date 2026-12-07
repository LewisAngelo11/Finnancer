"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExpenseForm } from "./expense-form";
import { ExpenseView } from "./expense-view";
import { FrequentTransactionForm } from "./frequent-transaction-form";
import { TransactionDetail } from "./transaction-detail";
import type { TransactionRecord } from "@/lib/services/transactions";

type ExpensesView = "lista" | "formulario" | "frecuente";

export function ExpensesPage() {
  const [view, setView] = useState<ExpensesView>("lista");
  const [viewingTransaction, setViewingTransaction] =
    useState<TransactionRecord | null>(null);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {viewingTransaction ? (
        <motion.div
          key="detalle"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <TransactionDetail
            transaction={viewingTransaction}
            onBack={() => setViewingTransaction(null)}
          />
        </motion.div>
      ) : view === "lista" ? (
        <motion.div
          key="lista"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ExpenseView
            onNewExpense={() => setView("formulario")}
            onViewTransaction={setViewingTransaction}
          />
        </motion.div>
      ) : view === "formulario" ? (
        <motion.div
          key="formulario"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <ExpenseForm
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
            kind="expense"
            onCancel={() => setView("formulario")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
