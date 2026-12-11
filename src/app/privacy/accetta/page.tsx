import Link from "next/link";
import { redirect } from "next/navigation";
import { BottoneInvio } from "@/components/BottoneInvio";
import { LinkLegali } from "@/components/DocumentoLegale";
import { Avviso, Card, Logo, bottone, parametro, type SearchParams } from "@/components/ui";
import { getSessione, isStaff, privacyInRegola } from "@/lib/sessione";
import { VERSIONE_PRIVACY } from "@/lib/privacy";
import { accettaPrivacy } from "./actions";

export const metadata = { title: "Privacy · Piscina Sassocorvaro" };

// Il "cancello": finché non si accetta la versione in vigore, l'app non si apre
export default async function AccettaPrivacyPage({ searchParams }: { searchParams: SearchParams }) {
  const sessione = await getSessione();
  if (!sessione?.profilo) redirect("/login");
  const { profilo } = sessione;
  if (profilo.deve_cambiare_password) redirect("/cambia-password");
  const staff = isStaff(profilo);
  if (privacyInRegola(profilo)) redirect(staff ? "/admin" : "/area");
  const sp = await searchParams;
  const aggiornamento = !!profilo.privacy_versione && profilo.privacy_versione !== VERSIONE_PRIVACY;

  return (
    <main className="spazio-sopra mx-auto max-w-xl px-4 py-8">
      <div className="mb-6">
        <Logo />
      </div>
      <h1 className="mb-1 text-2xl font-bold">{aggiornamento ? "Abbiamo aggiornato i documenti" : `Ciao ${profilo.nome}!`}</h1>
      <p className="mb-5 text-slate-600">
        {aggiornamento
          ? "Prima di continuare leggi le novità su privacy e condizioni d'uso."
          : "Prima di usare l'app leggi come trattiamo i tuoi dati e le regole d'uso. Ci vuole un minuto."}
      </p>
      <Avviso errore={parametro(sp.errore)} />

      <Card>
        <ul className="mb-5 space-y-2 text-sm text-slate-700">
          <li>📋 Usiamo i tuoi dati solo per prenotazioni, abbonamenti, ingressi, pagamenti e avvisi del servizio.</li>
          <li>🔒 Li vedono solo la reception autorizzata e chi gestisce l&apos;app; non li vendiamo a nessuno.</li>
          <li>🗑️ Prenotazioni e ingressi si cancellano da soli dopo 24 mesi; le ricevute restano 10 anni per legge.</li>
          <li>📥 Dal Profilo puoi scaricare i tuoi dati o chiederne la cancellazione quando vuoi.</li>
        </ul>
        <p className="mb-4 flex flex-wrap gap-3 text-sm">
          <Link href="/privacy" target="_blank" className="font-medium text-vasca underline">Leggi l&apos;informativa completa ↗</Link>
          <Link href="/condizioni" target="_blank" className="font-medium text-vasca underline">Leggi le condizioni d&apos;uso ↗</Link>
        </p>

        <form action={accettaPrivacy} className="space-y-4">
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm">
            <input type="checkbox" name="condizioni" required className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              <strong>Ho letto l&apos;informativa privacy e accetto le condizioni d&apos;uso</strong> (obbligatorio per usare l&apos;app)
            </span>
          </label>

          {staff && (
            <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
              <input type="checkbox" name="riservatezza" required className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                <strong>Impegno di riservatezza (staff)</strong>: tratto i dati dei clienti solo per il lavoro in piscina, seguendo le
                istruzioni del titolare; non li copio, non li comunico ad altri e non li uso per altri scopi, anche dopo la fine del
                rapporto; segnalo subito all&apos;admin ogni possibile violazione (password scoperte, accessi strani, dati inviati per
                errore).
              </span>
            </label>
          )}

          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm">
            <input type="checkbox" name="marketing" defaultChecked={profilo.marketing} className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Voglio ricevere novità, offerte e promozioni della piscina <span className="text-slate-500">(facoltativo: puoi cambiare
              idea dal Profilo quando vuoi)</span>
            </span>
          </label>

          <BottoneInvio className={`${bottone} w-full`}>Continua</BottoneInvio>
        </form>
      </Card>

      <form action="/esci" method="post" className="mt-4 text-center">
        <button type="submit" className="text-sm text-slate-500 underline">Non ora, esci</button>
      </form>
      <LinkLegali className="mt-6" />
    </main>
  );
}
