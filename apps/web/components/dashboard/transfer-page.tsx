"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TransferView } from "./transfer-view";
import { TransferForm } from "./transfer-form";
import { FrequentTransactionForm } from "./frequent-transaction-form";
import { TransactionDetail } from "./transaction-detail";
import type { TransactionRecord } from "@/lib/services/transactions";

type TransferViewState = "lista" | "formulario" | "frecuente";

export function TransferPage() {
  const [view, setView] = useState<TransferViewState>("lista");
  const [viewingTransaction, setViewingTransaction] = useState<TransactionRecord | null>(null);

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
          <TransferView
            onNewTransfer={() => setView("formulario")}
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
          <TransferForm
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
            kind="transfer"
            onCancel={() => setView("formulario")}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
