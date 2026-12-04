import Link from "next/link";
import { HeartPulse } from "lucide-react";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="DAWACARE — accueil">
      <span className="brand-mark" aria-hidden="true">
        <HeartPulse size={23} strokeWidth={1.6} />
      </span>
      <span>
        DAWA<span className="brand-gold">CARE</span>
        <small>PHARMACIE EN LIGNE</small>
      </span>
    </Link>
  );
}
