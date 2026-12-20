import Image from "next/image";
import Link from "next/link";

export function LogoMark({ className, alt = "" }: { className: string; alt?: string }) {
  return (
    <Image
      src="/icon.svg"
      alt={alt}
      width={500}
      height={500}
      loading="eager"
      className={className}
    />
  );
}

export function Logo({ href = "#" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center">
      <LogoMark className="h-9 w-auto" />
      <span className="ml-2 text-lg font-bold">Finnancer</span>
    </Link>
  );
}