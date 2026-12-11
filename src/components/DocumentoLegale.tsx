import Link from "next/link";
import { BottoneStampa } from "@/components/Stampa";
import { Logo, bottoneSecondario } from "@/components/ui";
import { VERSIONE_PRIVACY } from "@/lib/privacy";

// Impaginazione comune di informativa, condizioni e cookie
export function DocumentoLegale({ titolo, children }: { titolo: string; children: React.ReactNode }) {
  const versione = new Date(`${VERSIONE_PRIVACY}T12:00:00Z`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
  return (
    <main className="spazio-sopra mx-auto max-w-3xl px-4 py-8 print:py-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Logo />
        <div className="flex gap-2">
          <Link href="/login" className={bottoneSecondario}>
            ← App
          </Link>
          <BottoneStampa className={bottoneSecondario} />
        </div>
      </div>
      <article className="testo-legale rounded-2xl border border-slate-200 bg-white p-6 text-[15px] leading-relaxed text-slate-800 sm:p-8 print:border-0 print:p-0">
        <h1 className="mb-1 text-2xl font-bold text-abisso">{titolo}</h1>
        <p className="mb-6 text-sm text-slate-500">Versione del {versione}</p>
        {children}
      </article>
      <LinkLegali className="mt-6" />
    </main>
  );
}

// "Privacy · Condizioni d'uso · Cookie": in fondo a login, profilo e documenti
export function LinkLegali({ className = "" }: { className?: string }) {
  return (
    <nav className={`flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-500 print:hidden ${className}`} aria-label="Documenti">
      <Link href="/privacy" className="underline hover:text-abisso">Informativa privacy</Link>
      <Link href="/condizioni" className="underline hover:text-abisso">Condizioni d&apos;uso</Link>
      <Link href="/cookie" className="underline hover:text-abisso">Cookie</Link>
    </nav>
  );
}

// Un dato del titolare: se manca, un segnaposto ben visibile
export function Dato({ v, segnaposto }: { v: string; segnaposto: string }) {
  return v ? <>{v}</> : <span className="rounded bg-amber-100 px-1 text-amber-900">[{segnaposto}]</span>;
}
