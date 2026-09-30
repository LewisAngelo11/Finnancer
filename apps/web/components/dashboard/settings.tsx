"use client";

import { AnimatePresence, motion } from "motion/react";
import { Building2, LogOut, Moon, Save, Sparkles, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/lib/use-current-user";
import { useTheme, type Theme } from "../theme-provider";
import { clearSessionActive } from "@/lib/session";
import { Skeleton } from "@/components/ui/skeleton";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-subtle">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  type = "text",
  defaultValue,
  placeholder,
}: {
  label: string;
  type?: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm text-foreground placeholder:text-faint focus:border-primary/50 focus:outline-none"
      />
    </label>
  );
}

function FieldSkeleton({ label }: { label: string }) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <Skeleton width="100%" height={42} radius={12} />
    </div>
  );
}

function SubmitButton({
  children,
  disabled = false,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Save className="h-4 w-4" />
      {children}
    </button>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-overlay-strong"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}

function NotificationItem({
  title,
  subtitle,
  checked,
  onChange,
}: {
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="text-xs text-subtle">{subtitle}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}

const THEME_OPTIONS: { mode: Theme; label: string; icon: typeof Moon }[] = [
  { mode: "dark", label: "Oscuro", icon: Moon },
  { mode: "light", label: "Claro", icon: Sun },
];

function AppearanceToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex w-full rounded-xl border border-border bg-overlay p-1">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.mode}
          type="button"
          aria-pressed={theme === option.mode}
          onClick={() => setTheme(option.mode)}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            theme === option.mode
              ? "bg-surface text-foreground shadow-sm"
              : "text-subtle hover:text-foreground"
          }`}
        >
          <option.icon className="h-4 w-4" />
          {option.label}
        </button>
      ))}
    </div>
  );
}

type FinancialSpace = {
  id: string;
  name: string;
  type: "personal" | "business";
  role: "owner" | "admin" | "member" | "viewer";
};

function FinancialSpaceSettings() {
  const [financialSpace, setFinancialSpace] = useState<FinancialSpace | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<FinancialSpace["type"]>("business");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const response = await fetch("/api/financial-spaces/current", {
          cache: "no-store",
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error ?? "No pudimos cargar el espacio.");
        if (cancelled) return;

        const nextSpace = (data.financialSpace ?? null) as FinancialSpace | null;
        setFinancialSpace(nextSpace);
        if (nextSpace) {
          setName(nextSpace.name);
          setType(nextSpace.type);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "No pudimos cargar el espacio financiero.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!financialSpace || financialSpace.role !== "owner") return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/financial-spaces/current", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: financialSpace.id, name, type, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "No pudimos guardar los cambios.");

      setFinancialSpace(data.financialSpace as FinancialSpace);
      setName(data.financialSpace.name);
      setType(data.financialSpace.type);
      setPassword("");
      setSuccess("Espacio financiero actualizado correctamente.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No pudimos guardar los cambios.",
      );
    } finally {
      setSaving(false);
    }
  }

  const isOwner = financialSpace?.role === "owner";

  return (
    <AnimatePresence mode="wait" initial={false}>
      {loading ? (
        <motion.div
          key="financial-space-loading"
          role="status"
          aria-label="Cargando espacio financiero"
          className="space-y-4"
          exit={{ opacity: 0, y: -2 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <div className="flex items-center gap-3">
            <Skeleton width={40} height={40} radius={12} />
            <Skeleton width={180} height={18} radius={8} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldSkeleton label="Nombre del espacio" />
            <FieldSkeleton label="Tipo de espacio" />
          </div>
        </motion.div>
      ) : !financialSpace ? (
        <motion.p
          key="financial-space-empty"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={error ? "text-sm text-red-400" : "text-sm text-subtle"}
          role={error ? "alert" : undefined}
        >
          {error ?? "No encontramos un espacio financiero asociado."}
        </motion.p>
      ) : (
        <motion.form
          key="financial-space-loaded"
          onSubmit={handleSubmit}
          className="space-y-5"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
          <Building2 className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">{financialSpace.name}</p>
          <p className="text-xs text-subtle">
            {isOwner ? "Eres propietario de este espacio." : "Solo el propietario puede editarlo."}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Nombre del espacio
          </span>
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSuccess(null);
            }}
            disabled={!isOwner || saving}
            maxLength={80}
            required
            className="w-full rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Tipo de espacio
          </span>
          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value as FinancialSpace["type"]);
              setSuccess(null);
            }}
            disabled={!isOwner || saving}
            className="w-full rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm text-foreground focus:border-primary/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="personal">Finanzas personales</option>
            <option value="business">Negocio o empresa</option>
          </select>
        </label>
      </div>

      {isOwner && (
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
            Confirma tu contraseña para guardar
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setSuccess(null);
            }}
            disabled={saving}
            autoComplete="current-password"
            placeholder="••••••••"
            required
            className="w-full rounded-xl border border-border bg-overlay px-3.5 py-2.5 text-sm text-foreground placeholder:text-faint focus:border-primary/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:max-w-sm"
          />
        </label>
      )}

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {success && <p role="status" className="text-sm text-primary">{success}</p>}

      {isOwner && (
        <SubmitButton disabled={saving || name.trim().length === 0 || password.length === 0}>
          {saving ? "Guardando..." : "Guardar espacio"}
        </SubmitButton>
      )}
        </motion.form>
      )}
    </AnimatePresence>
  );
}

export function SettingsView() {
  const router = useRouter();
  const { user, loading } = useCurrentUser();
  const [notifications, setNotifications] = useState({
    overdue: true,
    payments: false,
    reports: true,
  });

  function toggleNotification(key: keyof typeof notifications) {
    setNotifications((current) => ({ ...current, [key]: !current[key] }));
  }

  function handleLogout() {
    void (async () => {
      try {
        await fetch("/api/auth/logout", { method: "POST" });
      } finally {
        clearSessionActive();
        router.replace("/");
        router.refresh();
      }
    })();
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "•";

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-xl font-bold text-foreground">Ajustes</h1>
        <p className="mt-1 text-sm text-subtle">
          Configura tu perfil, seguridad y preferencias.
        </p>
      </header>

      <Card title="Perfil" description="Tu información personal y de tu cuenta.">
        <form
          onSubmit={(event) => event.preventDefault()}
          className="space-y-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="profile-loading"
                role="status"
                aria-label="Cargando información del perfil"
                className="space-y-5"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="flex items-center gap-4">
                  <Skeleton width={56} height={56} radius="50%" />
                  <span className="text-xs text-subtle">
                    Tu avatar aparece en el panel y en los reportes.
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FieldSkeleton label="Nombre completo" />
                  <FieldSkeleton label="Correo electrónico" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="profile-loaded"
                className="space-y-5"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <div className="flex items-center gap-4">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-primary text-sm font-bold text-black">
                    {initials}
                  </div>
                  <span className="text-xs text-subtle">
                    Tu avatar aparece en el panel y en los reportes.
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    key={`name-${user?.id ?? "empty"}`}
                    label="Nombre completo"
                    defaultValue={user?.name ?? ""}
                  />
                  <Field
                    key={`email-${user?.id ?? "empty"}`}
                    label="Correo electrónico"
                    type="email"
                    defaultValue={user?.email ?? ""}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <SubmitButton disabled={loading}>Guardar cambios</SubmitButton>
        </form>
      </Card>

      <Card
        title="Espacio financiero actual"
        description="Consulta y administra la información del espacio en el que estás trabajando."
      >
        <FinancialSpaceSettings />
      </Card>

      <Card
        title="Apariencia"
        description="Cambia entre tema oscuro y claro. El color de la marca se mantiene."
      >
        <AppearanceToggle />
      </Card>

      <Card title="Seguridad" description="Actualiza tu contraseña de acceso.">
        <form
          onSubmit={(event) => event.preventDefault()}
          className="space-y-4"
        >
          <Field
            label="Contraseña actual"
            type="password"
            placeholder="••••••••"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nueva contraseña" type="password" placeholder="••••••••" />
            <Field label="Confirmar contraseña" type="password" placeholder="••••••••" />
          </div>
          <SubmitButton>Cambiar contraseña</SubmitButton>
        </form>
      </Card>

      <Card title="Notificaciones" description="Elige qué avisos quieres recibir.">
        <div className="divide-y divide-overlay">
          <NotificationItem
            title="Facturas vencidas"
            subtitle="Te avisamos cuando una factura está por vencer."
            checked={notifications.overdue}
            onChange={() => toggleNotification("overdue")}
          />
          <NotificationItem
            title="Pagos y cobranza"
            subtitle="Novimiento de los pagos recibidos."
            checked={notifications.payments}
            onChange={() => toggleNotification("payments")}
          />
          <NotificationItem
            title="Reportes listos"
            subtitle="Cuando un reporte fiscal esté generado."
            checked={notifications.reports}
            onChange={() => toggleNotification("reports")}
          />
        </div>
      </Card>

      <Card title="Plan" description="Tu suscripción actual.">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Prueba Pro</p>
              <p className="text-xs text-subtle">Finaliza en 14 días</p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full bg-button px-5 py-2.5 text-sm font-semibold text-button-foreground transition-colors hover:bg-button-hover"
          >
            Subir a Pro
          </button>
        </div>
      </Card>

      <section className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
        <h2 className="text-base font-semibold text-foreground">Sesión</h2>
        <p className="mt-0.5 text-sm text-subtle">
          Cierra la sesión en este dispositivo.
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-red-500/30 px-5 py-2.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </section>
    </div>
  );
}
