import { Logo } from "../../components/logo";
import { DocsNav } from "./_components/docs-nav";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col bg-[#0a0a0a] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 w-full items-center px-5 sm:px-8">
          <Logo href="/" />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-5 py-8 md:flex-row md:gap-14 md:py-12 sm:px-8">
        <DocsNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
