import Link from "next/link";
import { HeartPulse } from "lucide-react";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="DAWACARE — accueil">
      <span className="brand-mark" aria-hidden="true">
        <HeartPulse size={34} strokeWidth={1.75} />
      </span>
      <span className="brand-wordmark">
        <strong>
          DAWA<span className="brand-gold">CARE</span>
        </strong>
        <small>PHARMACIE EN LIGNE</small>
      </span>
    </Link>
  );
}
