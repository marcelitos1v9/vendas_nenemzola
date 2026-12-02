import Image from "next/image";
import { siteConfig } from "@/config/site";

/** Logo horizontal (monograma + "zola"). Arquivos originais do manual, sem redesenho. */
export function Logo({ className = "h-9 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/brand/zola-horizontal-vinho.svg"
      alt={siteConfig.name}
      width={482}
      height={174}
      priority
      className={className}
    />
  );
}

export function Monogram({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/brand/zola-monograma-vinho.svg"
      alt=""
      width={280}
      height={340}
      className={className}
    />
  );
}
