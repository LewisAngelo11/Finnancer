"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExpenseForm } from "./expense-form";
import { ExpenseView } from "./expense-view";
import { FrequentTransactionForm } from "../frequent-transaction-form";
import { TransactionDetail } from "../transaction-detail";
import type { TransactionRecord } from "@/lib/services/transactions";
import type { FrequentTransactionRecord } from "@/lib/services/frequent-transactions";

type ExpensesView = "lista" | "formulario" | "frecuente";

export function ExpensesPage() {
  const [view, setView] = useState<ExpensesView>("lista");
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
          <ExpenseView
            onNewExpense={openCreateForm}
            onNewFrequent={openCreateFrequent}
            onEditFrequent={openEditFrequent}
            onEditExpense={openEditForm}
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
          <ExpenseForm
            transaction={editingTransaction}
            onCancel={closeForm}
            onCreateFrequent={openCreateFrequent}
          />
        </motion.div>
      ) : (
        <motion.div
          key={
            editingFrequent
              ? `edit-frequent-${editingFrequent.id}`
              : "create-frequent"
          }
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <FrequentTransactionForm
            kind="expense"
            frequentTransaction={editingFrequent}
            onCancel={closeFrequentForm}
            onSuccess={closeFrequentForm}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
