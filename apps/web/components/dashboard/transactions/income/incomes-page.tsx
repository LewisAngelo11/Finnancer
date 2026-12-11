"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IncomeView } from "./income-view";
import { IncomeForm } from "./income-form";
import { FrequentTransactionForm } from "../frequent-transaction-form";
import { TransactionDetail } from "../transaction-detail";
import type { TransactionRecord } from "@/lib/services/transactions";
import type { FrequentTransactionRecord } from "@/lib/services/frequent-transactions";

type IncomesView = "lista" | "formulario" | "frecuente";

export function IncomesPage() {
  const [view, setView] = useState<IncomesView>("lista");
  const [viewingTransaction, setViewingTransaction] =
    useState<TransactionRecord | null>(null);
  const [editingTransaction, setEditingTransaction] =
    useState<TransactionRecord | null>(null);
  const [editingFrequent, setEditingFrequent] =
    useState<FrequentTransactionRecord | null>(null);

  function openCreateForm() {
    setViewingTransaction(null);
    setEditingTransaction(null);
    setView("formulario");
  }

  function openEditForm(transaction: TransactionRecord) {
    setViewingTransaction(null);
    setEditingTransaction(transaction);
    setView("formulario");
  }

  function closeForm() {
    setEditingTransaction(null);
    setView("lista");
  }

  function openCreateFrequent() {
    setEditingFrequent(null);
    setView("frecuente");
  }

  function openEditFrequent(frequent: FrequentTransactionRecord) {
    setEditingFrequent(frequent);
    setView("frecuente");
  }

  function closeFrequentForm() {
    setEditingFrequent(null);
    setView("lista");
  }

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
            onEdit={() => openEditForm(viewingTransaction)}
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
          <IncomeView
            onNewIncome={openCreateForm}
            onNewFrequent={openCreateFrequent}
            onEditFrequent={openEditFrequent}
            onEditIncome={openEditForm}
            onViewTransaction={setViewingTransaction}
          />
        </motion.div>
      ) : view === "formulario" ? (
        <motion.div
          key={editingTransaction ? `edit-${editingTransaction.id}` : "create"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <IncomeForm
            transaction={editingTransaction}
            onCancel={closeForm}
            onCreateFrequent={openCreateFrequent}
          />
        </motion.div>
      ) : (
        <motion.div
          key={editingFrequent ? `edit-frequent-${editingFrequent.id}` : "create-frequent"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <FrequentTransactionForm
            kind="income"
            frequentTransaction={editingFrequent}
            onCancel={closeFrequentForm}
            onSuccess={closeFrequentForm}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
