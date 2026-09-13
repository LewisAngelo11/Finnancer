import { Logo } from "./logo";

const columns = [
  {
    title: "Producto",
    links: ["Funcionalidades", "Precios", "Integraciones", "Seguridad", "Roadmap"],
  },
  {
    title: "Recursos",
    links: ["Centro de ayuda", "Guías contables", "Webinars", "API docs", "Estado del servicio"],
  },
  {
    title: "Empresa",
    links: ["Sobre nosotros", "Blog", "Trabaja con nosotros", "Contacto", "Prensa"],
  },
  {
    title: "Legal",
    links: ["Términos de uso", "Privacidad", "Cookies", "GDPR", "Conformidad fiscal"],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))] py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-neutral-500">
              Gestión financiera y contable para personas y negocios.
              Organiza tu dinero y entiende mejor tus finanzas.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="mb-4 text-sm font-semibold text-white">
                  {column.title}
                </p>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="text-sm text-neutral-500 transition-colors hover:text-white"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-xs text-neutral-500">
            © {new Date().getFullYear()} Finnancer · Gestión financiera y contable.
          </p>
          <p className="text-xs text-neutral-500">
            Para tus finanzas personales, tu negocio o ambos.
          </p>
        </div>
      </div>
    </footer>
  );
}