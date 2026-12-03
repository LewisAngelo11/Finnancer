import Image from "next/image";
import Link from "next/link";

export function Logo({ href = "#" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center">
      <Image
        src="/logo.png"
        alt="Finnancer"
        width={500}
        height={500}
        priority
        className="h-9 w-auto"
      />
      <span className="ml-2 text-lg font-bold">Finnancer</span>
    </Link>
  );
}