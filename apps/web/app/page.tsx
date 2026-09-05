export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center text-center">
        <span className="mb-6 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
          Software contable para SaaS
        </span>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          Gestiona la contabilidad de tu negocio con{" "}
          <span className="text-primary">Finnancer</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          Una plataforma de contabilidad moderna, simple y ágil. Controla tus
          finanzas, facturas y reportes desde un solo lugar.
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <a
            href="#"
            className="rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Comenzar gratis
          </a>
          <a
            href="#"
            className="rounded-full border border-border px-6 py-3 font-medium text-foreground transition-colors hover:bg-muted"
          >
            Ver demo
          </a>
        </div>
      </div>
    </main>
  );
}