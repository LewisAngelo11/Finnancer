"use client";

import {
  Archive,
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Search,
  ChartPie,
  Eye,
  Pencil,
  Trash2
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Select } from "../../../ui/select";
import { Skeleton } from "../../../ui/skeleton";
import { useEffect, useState } from "react";
import { RowActionsMenu } from "../../row-actions-menu";
import {
  CategoryFormDialog,
  categoriaFromRecord,
  type Categoria,
  type CategoryDialogMode,
  type CategoryDraft
} from "../../category-form-dialog";
import { CategoriesTable } from "../../categories-table";
import { ApiError } from "@/lib/services/api";
import { createCategory, updateCategory, customCategoriesOf, listCategories, categoriesOf } from "@/lib/services/categories";
import { listTransactions, transactionOf, type TransactionRecord } from "@/lib/services/transactions";
import {
  listFrequentTransactions,
  type FrequentTransactionRecord,
} from "@/lib/services/frequent-transactions";
import { formatDateTime } from "@/lib/utils/format-date";
import { FinancialAccount, listFinancialAccounts } from "@/lib/services/accounts";
import {
  modalOriginFromElement,
  type ModalOrigin,
} from "../../../auth-modal-shell";
import { RegisterFrequentTransactionModal } from "../register-frequent-transaction-modal";

const stats = [
  {
    label: "Gastos pagados",
    value: "",
    note: "↓ 8.2% vs. periodo anterior",
    icon: ArrowUpRight,
    barprogres: false,
    expense: true
  },
  {
    label: "Gastos pendientes",
    value: "",
    note: "5 pagos pendientes",
    icon: Clock,
    barprogres: false,
    expense: false
  },
  {
    label: "Mayor categoría de gasto",
    value: "",
    note: "",
    icon: ChartPie,
    barprogres: true,
    expense: false
  },
];

const CUENTAS = ["Banco principal", "Tarjeta empresarial", "Efectivo"];

const ESTADO_LABEL: Record<TransactionRecord["status"], string> = {
  pending: "Pendiente",
  paid: "Pagado",
  collected: "Cobrado",
  completed: "Completada",
  cancelled: "Cancelado",
};

function EstadoBadge({ estado }: { estado: TransactionRecord["status"] }) {
  const pagado = estado === "paid";
  const Icon = pagado ? CheckCircle2 : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        pagado
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3 w-3" />
      {ESTADO_LABEL[estado]}
    </span>
  );
}

type ExpenseListTab = "transacciones" | "frecuentes" | "programados";

const EXPENSE_LIST_TABS: {
  id: ExpenseListTab;
  label: string;
}[] = [
  { id: "transacciones", label: "Transacciones" },
  { id: "frecuentes", label: "Frecuentes" },
  { id: "programados", label: "Programados" },
];

function EmptyExpenses({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ArrowDownRight className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">No tienes gastos registrados</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Agrega tu primer gasto para comenzar a tener registro de tus salidas.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover"
      >
        <Plus className="h-4 w-4" />
        Nuevo gasto
      </button>
    </div>
  );
}


function EmptyFrequentExpenses({ onAdd }: { onAdd?: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Bookmark className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">
        No tienes gastos frecuentes
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Guarda plantillas de gastos habituales para registrarlos más rápido
        la próxima vez.
      </p>
      <button
        type="button"
        onClick={onAdd}
        disabled={!onAdd}
        className="btn-glow mt-6 inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Plus className="h-4 w-4" />
        Agregar frecuente
      </button>
    </div>
  );
}

function EmptyScheduledExpenses() {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-overlay-soft px-6 py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <CalendarClock className="h-6 w-6" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">
        No tienes gastos programados
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-subtle">
        Programa gastos recurrentes para que Finnancer te avise o los
        registre según tu plan.
      </p>
    </div>
  );
}

function ExpensesTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <tr key={index}>
          <td className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={96} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={112} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={84} height={24} radius={999} />
          </td>
          <td className="px-5 py-3.5">
            <div className="flex justify-end">
              <Skeleton width={72} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={132} height={14} />
          </td>
          <td className="px-3 py-3.5">
            <Skeleton width={32} height={32} radius={8} />
          </td>
        </tr>
      ))}
    </>
  );
}

function FrequentsTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }, (_, index) => (
        <tr key={index}>
          <td className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Skeleton width={36} height={36} radius={12} />
              <Skeleton width={148} height={14} />
            </div>
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={132} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={112} height={14} />
          </td>
          <td className="px-5 py-3.5">
            <Skeleton width={84} height={24} radius={999} />
          </td>
          <td className="px-3 py-3.5">
            <Skeleton width={32} height={32} radius={8} />
          </td>
        </tr>
      ))}
    </>
  );
}

function FilterSelect({
  placeholder,
  options,
  onValueChange
}: {
  placeholder: string;
  options: FinancialAccount[] | Categoria[];
  onValueChange?: (value: string) => void;
}) {
  return (
    <Select
      label={placeholder}
      compact
      options={[
        { value: "", label: placeholder },
        ...options.map((option) => ({
          value: option.id ? option.id : "",
          label: "name" in option ? option.name : option.nombre
        })),
      ]}
      onValueChange={onValueChange}
    />
  );
}

export function ExpenseView({
  onNewExpense,
  onNewFrequent,
  onEditFrequent,
  onEditExpense,
  onViewTransaction,
}: {
  onNewExpense?: () => void;
  onNewFrequent?: () => void;
  onEditFrequent?: (frequent: FrequentTransactionRecord) => void;
  onEditExpense?: (transaction: TransactionRecord) => void;
  onViewTransaction?: (transaction: TransactionRecord) => void;
}) {
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [frequentTransactions, setFrequentTransactions] = useState<
    FrequentTransactionRecord[]
  >([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [customCategories, setCustomCategories] = useState<Categoria[]>([]);
  const [cuentas, setCuentas] = useState<FinancialAccount[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [loadingFrequents, setLoadingFrequents] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [categoryDialog, setCategoryDialog] = useState<{
    mode: CategoryDialogMode;
    categoria?: Categoria;
  } | null>(null);
  const [categoryOrigin, setCategoryOrigin] = useState<ModalOrigin | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const [listTab, setListTab] = useState<ExpenseListTab>("transacciones");
  const [search, setSearch] = useState("");
  const [frequentSearch, setFrequentSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [accountsFilter, setAccountsFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [frequentPage, setFrequentPage] = useState(1);
  const [registerFrequent, setRegisterFrequent] =
    useState<FrequentTransactionRecord | null>(null);
  const [registerOrigin, setRegisterOrigin] = useState<ModalOrigin | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const fade = { duration: reduceMotion ? 0 : 0.22, ease: "easeOut" as const };

  function openRegisterFrequent(
    frequent: FrequentTransactionRecord,
    trigger: HTMLElement,
  ) {
    setRegisterFrequent(frequent);
    setRegisterOrigin(modalOriginFromElement(trigger));
    setRegisterOpen(true);
  }

  function closeRegisterFrequent() {
    setRegisterOpen(false);
  }

  const itemsPerPage = 5;
  const totalPages = Math.ceil(transactions.length / itemsPerPage);

  const normalizeSearch = search.trim().toLocaleLowerCase("es");
  const visibleTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      normalizeSearch.length === 0 ||
      transaction.concept.toLocaleLowerCase("es").includes(normalizeSearch)
    const matchesCategoryFilter = categoryFilter === "" || transaction.category?.id === categoryFilter
    const matchesAccountFilter = accountsFilter === "" || transaction.from_account?.id === accountsFilter
    return matchesSearch && matchesCategoryFilter && matchesAccountFilter;
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTransactions = visibleTransactions.slice(startIndex, endIndex);

  const normalizeFrequentSearch = frequentSearch.trim().toLocaleLowerCase("es");
  const visibleFrequents = frequentTransactions.filter((frequent) =>
    normalizeFrequentSearch.length === 0
    || frequent.name.toLocaleLowerCase("es").includes(normalizeFrequentSearch),
  );
  const frequentTotalPages = Math.ceil(visibleFrequents.length / itemsPerPage);
  const frequentStartIndex = (frequentPage - 1) * itemsPerPage;
  const frequentEndIndex = frequentStartIndex + itemsPerPage;
  const paginatedFrequents = visibleFrequents.slice(
    frequentStartIndex,
    frequentEndIndex,
  );

  useEffect(() => {
    setFrequentPage(1);
  }, [frequentSearch]);

  useEffect(() => {
    if (frequentTotalPages === 0) {
      setFrequentPage(1);
      return;
    }
    if (frequentPage > frequentTotalPages) setFrequentPage(frequentTotalPages);
  }, [frequentPage, frequentTotalPages]);

  useEffect(() => {
    let active = true;

    const getAllData = async () => {
      try {
        const [transacciones, frecuentes, categorias, cuentas] = await Promise.all([
          listTransactions(),
          listFrequentTransactions({ type: "expense" }),
          listCategories(),
          listFinancialAccounts(),
        ]);

        if (!active) return;

        setTransactions(transactionOf(transacciones, "expense"));
        setFrequentTransactions(frecuentes);

        setCategorias(categoriesOf(categorias, "expense").map(categoriaFromRecord));
        setCustomCategories(customCategoriesOf(categorias, "expense").map(categoriaFromRecord));

        setCuentas(cuentas);
        setLoadError("");
      } catch (error: unknown) {
        if (!active) return;

        setLoadError(
          error instanceof ApiError
            ? error.message
            : "No se pudieron cargar algunas de las entidades.",
        );
      } finally {
        if (active) {
          setLoadingTransactions(false);
          setLoadingFrequents(false);
          setLoadingCategories(false);
        }
      }
    }

    getAllData();

    return () => {
      active = false;
    };
  }, []);

  async function createNewCategory(draft: CategoryDraft) {
    const { category } = await createCategory({
      name: draft.nombre,
      description: draft.descripcion || null,
      type: "expense",
    });
  
    const created = categoriaFromRecord(category);
  
    setCustomCategories((actuales) =>
      [...actuales, created].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    );
  }

  async function updateOneCategory(draft: CategoryDraft) {
      const { category } = await updateCategory({
        id: draft.id ?? "",
        name: draft.nombre,
        description: draft.descripcion || null,
        type: "expense",
      });
  
      const updated = categoriaFromRecord(category);
  
      setCustomCategories((actuales) => 
        actuales.map((categoria) => 
          categoria.id === updated.id
            ? { ...categoria, nombre: updated.nombre, descripcion: updated.descripcion }
            : categoria
        )
      );
    }

  function openCategoryDialog(
    mode: CategoryDialogMode,
    trigger: HTMLElement,
    categoria?: Categoria,
  ) {
    setCategoryDialog({ mode, categoria });
    setCategoryOrigin(modalOriginFromElement(trigger));
    setCategoryOpen(true);
  }

  function closeCategoryDialog() {
    setCategoryOpen(false);
  }

  const onSuccess = async () => {
    const all = await listTransactions();
    setTransactions(transactionOf(all, "expense"));
  }

  const gastoMensual = transactions.filter(expense => expense.status === "paid")
    .reduce((acc, expense) => acc + expense.amount, 0);
    
  stats[0].value = `$${gastoMensual.toLocaleString("es-MX")}MXN`;

  const gastoMensualPendiente = transactions.filter(expene => expene.status === "pending")
  const totalGastoMensualPendiente = gastoMensualPendiente.reduce((acc, expense) => acc + expense.amount, 0);
  
  stats[1].value = `$${totalGastoMensualPendiente.toLocaleString("es-MX")}MXN`;
  stats[1].note = `${gastoMensualPendiente.length} pagos pendientes`;

  const gastosPagados = transactions.filter(expense => expense.status === "paid");
  const gastosPorCategoria = gastosPagados.reduce<Record<string, number>>(
    (acc, element) => {
      const key = element.category?.name;
      if (!key) return acc;

      if (acc[key]) {
        acc[key] += element.amount;
      } else {
        acc[key] = element.amount ;
      }

      return acc;
    },
    {}
  );

  const categoriaMasGasto = Object.entries(gastosPorCategoria)
  .sort((a, b) => b[1] - a[1])[0];

  const nombreCategoríaMasGasto = categoriaMasGasto ? categoriaMasGasto[0] : "";
  const valorCategoriaMasGasto = categoriaMasGasto ? categoriaMasGasto[1] : 0;

  const porcentajeMasGasto =
  categoriaMasGasto && gastoMensual > 0
    ? Number(((categoriaMasGasto[1] / gastoMensual) * 100).toFixed(1))
    : 0;

  stats[2].value = `${nombreCategoríaMasGasto}`
  stats[2].note = `$${valorCategoriaMasGasto} · ${porcentajeMasGasto}% del total`

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-subtle">
            Transacciones
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Gastos
          </h1>
          <p className="mt-1 text-sm text-subtle">
            Registra y da seguimiento a los gastos de tu espacio.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(event) =>
              openCategoryDialog("crear", event.currentTarget)
            }
            className="flex items-center gap-2 rounded-full border border-border bg-overlay px-4 py-2 text-sm font-medium transition-colors hover:bg-overlay-strong hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            Agregar categoría
          </button>
          <button
            type="button"
            onClick={onNewExpense}
            className="btn-glow inline-flex items-center gap-2 rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            <Plus className="h-4 w-4" />
            Nuevo gasto
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-overlay-soft p-5"
          >
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <stat.icon className={`h-5 w-5 ${ stat.expense ? "text-red-400" : "text-foreground/60" }`} />
              {stat.label}
            </p>
            <AnimatePresence mode="wait" initial={false}>
              {loadingTransactions ? (
                <motion.div
                  key="stat-skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="mt-2 space-y-2"
                >
                  <Skeleton width={128} height={28} radius={8} />
                  <Skeleton width={88} height={12} radius={6} />
                </motion.div>
              ) : (
                <motion.div
                  key="stat-value"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                >
                  <p className="mt-2 font-display text-2xl font-bold tracking-tight">
                    {stat.value === "" ? "Sin registro" : stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-subtle">
                    {stat.note === "" ? "Sin registro" : stat.note}
                  </p>
                    {stat.barprogres && (
                      <div className="mt-2 flex w-full h-1 bg-muted-foreground/20 rounded-3xl">
                        <span
                          className="flex h-1 bg-red-400 rounded-3xl"
                          style={{ width: `${porcentajeMasGasto}%` }}
                        />
                      </div>
                    )}
                  
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      <div
        className="mt-8 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-overlay p-1.5 sm:inline-grid sm:w-auto"
        role="tablist"
        aria-label="Vistas de gastos"
      >
        {EXPENSE_LIST_TABS.map((tab) => {
          const active = listTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setListTab(tab.id)}
              className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors sm:px-5 ${
                active
                  ? "bg-primary/10 text-primary ring-1 ring-primary/25"
                  : "text-subtle hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        className="mt-6 min-w-0 max-w-full rounded-2xl border border-border bg-surface"
        aria-busy={
          (listTab === "transacciones" && loadingTransactions)
          || (listTab === "frecuentes" && loadingFrequents)
        }
      >
        <AnimatePresence mode="wait" initial={false}>
        {listTab === "frecuentes" ? (
          <motion.div
            key={loadingFrequents ? "frecuentes-loading" : "frecuentes"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            {!loadingFrequents && frequentTransactions.length === 0 ? (
              <EmptyFrequentExpenses onAdd={onNewFrequent} />
            ) : (
              <>
                {loadingFrequents ? (
                  <span className="sr-only">Cargando gastos frecuentes</span>
                ) : null}
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
                    <Search className="h-4 w-4 text-faint" />
                    <input
                      placeholder="Buscar por nombre…"
                      disabled={loadingFrequents}
                      value={frequentSearch}
                      onChange={(e) => setFrequentSearch(e.target.value)}
                      className="w-full bg-transparent outline-none placeholder:text-faint disabled:cursor-not-allowed"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={onNewFrequent}
                    disabled={!onNewFrequent || loadingFrequents}
                    className="btn-glow inline-flex items-center justify-center gap-2 self-start rounded-full bg-button px-4 py-2 text-sm font-semibold text-button-foreground hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    Agregar frecuente
                  </button>
                </div>

                <div className="min-h-91 max-w-full overflow-x-auto">
                  <motion.div
                    key={loadingFrequents ? "loading" : frequentPage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={fade}
                    className="w-fit min-w-full"
                  >
                    <table className="w-full min-w-0 text-left text-sm">
                      <thead>
                        <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                          <th className="px-5 py-3 font-medium">Nombre</th>
                          <th className="px-5 py-3 font-medium">Concepto</th>
                          <th className="px-5 py-3 font-medium">Cuenta</th>
                          <th className="px-5 py-3 font-medium">Estado</th>
                          <th className="px-3 py-3 font-medium">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {loadingFrequents ? (
                          <FrequentsTableSkeleton />
                        ) : (
                          paginatedFrequents.map((frequent, index) => (
                            <tr
                              key={frequent.id}
                              role="button"
                              tabIndex={0}
                              aria-label={`Registrar movimiento con ${frequent.name}`}
                              onClick={(event) =>
                                openRegisterFrequent(frequent, event.currentTarget)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  openRegisterFrequent(
                                    frequent,
                                    event.currentTarget,
                                  );
                                }
                              }}
                              className="cursor-pointer transition-colors hover:bg-overlay-soft"
                            >
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-3">
                                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                    <Bookmark className="h-4 w-4" />
                                  </span>
                                  <span className="whitespace-nowrap text-[12px] font-medium text-foreground">
                                    {frequent.name}
                                  </span>
                                </div>
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                                {frequent.concept}
                              </td>
                              <td
                                className={`whitespace-nowrap px-5 py-3.5 text-[11px] ${
                                  frequent.from_account?.name
                                    ? "text-muted-foreground"
                                    : "text-subtle/60"
                                }`}
                              >
                                {frequent.from_account?.name ?? "Sin cuenta asignada"}
                              </td>
                              <td className="whitespace-nowrap px-5 py-3.5 text-[11px]">
                                <EstadoBadge estado={frequent.default_status} />
                              </td>
                              <td
                                className="px-3 py-3.5"
                                onClick={(event) => event.stopPropagation()}
                                onKeyDown={(event) => event.stopPropagation()}
                              >
                                <RowActionsMenu
                                  buttonLabel={`Acciones de ${frequent.name}`}
                                  opensUp={
                                    index > 0
                                    || paginatedFrequents.length - 1 === index
                                  }
                                  actions={[
                                    {
                                      label: "Registrar movimiento",
                                      icon: Plus,
                                      onSelect: (trigger) =>
                                        openRegisterFrequent(frequent, trigger),
                                    },
                                    {
                                      label: "Editar",
                                      icon: Pencil,
                                      onSelect: () => onEditFrequent?.(frequent),
                                    },
                                    {
                                      label: "Archivar",
                                      icon: Archive,
                                      danger: true,
                                    },
                                  ]}
                                />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </motion.div>
                </div>

                <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                  {loadingFrequents ? (
                    <Skeleton width={148} height={12} radius={6} />
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Mostrando {visibleFrequents.length > 0 ? frequentStartIndex + 1 : "0"}–
                      {frequentEndIndex <= visibleFrequents.length
                        ? `${frequentEndIndex}`
                        : `${visibleFrequents.length}`}{" "}
                      de {visibleFrequents.length} frecuentes
                    </p>
                  )}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={frequentPage === 1 || loadingFrequents}
                      onClick={() => setFrequentPage((prev) => prev - 1)}
                      aria-label="Página anterior"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: frequentTotalPages }, (_, index) => (
                      <button
                        key={index}
                        type="button"
                        disabled={loadingFrequents}
                        onClick={() => setFrequentPage(index + 1)}
                        className={`${
                          frequentPage === index + 1
                            ? "border-muted bg-overlay-strong text-muted-foreground/80"
                            : "border-border bg-white text-muted-foreground"
                        } grid h-8 w-8 place-items-center rounded-lg border text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50`}
                      >
                        {index + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={
                        frequentPage >= frequentTotalPages || loadingFrequents
                      }
                      onClick={() => setFrequentPage((prev) => prev + 1)}
                      aria-label="Página siguiente"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        ) : listTab === "programados" ? (
          <motion.div
            key="programados"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            <EmptyScheduledExpenses />
          </motion.div>
        ) : !loadingTransactions && transactions.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            <EmptyExpenses onAdd={onNewExpense ?? (() => {})} />
          </motion.div>
        ) : (
          <motion.div
            key={loadingTransactions ? "loading" : "ready"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
          {loadingTransactions ? (
            <span className="sr-only">Cargando gastos</span>
          ) : null}
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm sm:max-w-xs">
            <Search className="h-4 w-4 text-faint" />
            <input
              placeholder="Buscar por concepto…"
              disabled={loadingTransactions}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none placeholder:text-faint disabled:cursor-not-allowed"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <FilterSelect placeholder="Todas las categorías" options={categorias} onValueChange={setCategoryFilter} />
            <FilterSelect placeholder="Todas las cuentas" options={cuentas} onValueChange={setAccountsFilter}/>
          </div>
        </div>

        <div className="min-h-91 max-w-full overflow-x-auto">
          <motion.div
            key={loadingTransactions ? "loading" : currentPage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={fade}
            className="w-fit min-w-full"
          >
            <table className="w-full min-w-0 text-left text-sm">
              <thead>
                <tr className="border-y border-border bg-overlay-soft/80 text-[10px] font-medium uppercase tracking-wide text-faint">
                  <th className="px-5 py-3 font-medium">Concepto</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 font-medium">Cuenta</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 text-right font-medium">Monto</th>
                  <th className="px-5 py-3 font-medium">Fecha y hora</th>
                  <th className="px-3 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loadingTransactions ? (
                  <ExpensesTableSkeleton />
                ) : (
                  paginatedTransactions.map((transaction, index) => (
                  <tr
                    key={transaction.id}
                    className="transition-colors hover:bg-overlay-soft"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                          <ArrowDownRight className="h-4 w-4" />
                        </span>
                        <span className="whitespace-nowrap font-medium text-[12px] text-foreground">
                          {transaction.concept}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                      {transaction.category?.name}
                    </td>
                    <td className={`whitespace-nowrap px-5 py-3.5 text-[11px] ${transaction.from_account?.name ? "text-muted-foreground" : "text-subtle/60" }`}>
                      {!transaction.from_account?.name ? "Sin cuenta asignada" : transaction.from_account?.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[11px]">
                      <EstadoBadge estado={transaction.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-foreground">
                      ${transaction.amount.toLocaleString("es-MX")}
                      <p className="text-[10px] text-muted-foreground">MXN</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[11px] text-muted-foreground">
                      {formatDateTime(transaction.occurred_at)}
                    </td>
                    <td className="px-3 py-3.5">
                      <RowActionsMenu
                        buttonLabel={`Acciones de ${transaction.concept}`}
                        opensUp={index > 0 || transactions.length - 1 === index}
                        actions={[
                          { label: "Ver transacción", icon: Eye, onSelect: () => onViewTransaction?.(transaction) },
                          { label: "Editar", icon: Pencil, onSelect: () => onEditExpense?.(transaction) },
                          { label: "Cancelar", icon: Trash2, danger: true },
                        ]}
                      />
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </motion.div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          {loadingTransactions ? (
            <Skeleton width={148} height={12} radius={6} />
          ) : (
            <p className="text-xs text-muted-foreground">
              Mostrando {visibleTransactions.length > 0 ? startIndex + 1 : "0"}–
              {endIndex <= visibleTransactions.length 
                ? `${endIndex}` 
                : `${visibleTransactions.length}`} de {visibleTransactions.length} gastos
            </p>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              aria-label="Página anterior"
              className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentPage(index + 1)}
                className={`${currentPage === index + 1 ? "bg-overlay-strong border-muted text-muted-foreground/80" : "bg-white border-border text-muted-foreground"} border grid h-8 w-8 place-items-center rounded-lg text-sm font-medium`}
              >
                {index + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              aria-label="Página siguiente"
              className="grid h-8 w-8 place-items-center rounded-lg border border-border text-faint"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

          </motion.div>
        )}
        </AnimatePresence>

        <CategoryFormDialog
          tipoCategoria="Gasto"
          open={categoryOpen}
          onClose={closeCategoryDialog}
          mode={categoryDialog?.mode}
          categoria={categoryDialog?.categoria}
          origin={categoryOrigin}
          onCreate={createNewCategory}
          onEdit={updateOneCategory}
        />

        <RegisterFrequentTransactionModal
          open={registerOpen}
          frequent={registerFrequent}
          origin={registerOrigin}
          onClose={closeRegisterFrequent}
          onSuccess={onSuccess}
        />
      </div>

      {loadError ? (
        <p role="alert" className="mt-4 text-sm text-red-400">{loadError}</p>
      ) : null}

      <CategoriesTable
        categorias={customCategories}
        loading={loadingCategories}
        onView={(categoria, trigger) =>
          openCategoryDialog("ver", trigger, categoria)
        }
        onEdit={(categoria, trigger) =>
          openCategoryDialog("editar", trigger, categoria)
        }
        onArchive={(categoria) =>
          setCategorias((actuales) =>
            actuales.filter((actual) => actual.id !== categoria.id)
          )
        }
      />
    </>
  );
}
