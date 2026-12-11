import Link from "next/link";
import { BottoneInvio } from "@/components/BottoneInvio";
import { Avviso, Badge, Card, Titolo, bottone, bottoneSecondario, campo, etichetta, parametro, type SearchParams } from "@/components/ui";
import { richiediStaff } from "@/lib/sessione";
import { etichettaGiorno, oraDi } from "@/lib/formato";
import { VERSIONE_PRIVACY, leggiTitolare } from "@/lib/privacy";
import { chiudiRichiesta, salvaTitolare } from "./actions";

export const metadata = { title: "Privacy · Gestione" };

type Richiesta = {
  id: number;
  creata_il: string;
  utente_id: string | null;
  nome: string | null;
  tipo: string;
  testo: string | null;
  stato: string;
  esito: string | null;
  gestita_il: string | null;
};

const TIPI: Record<string, string> = {
  cancellazione: "Cancellazione",
  rettifica: "Rettifica",
  limitazione: "Limitazione",
  opposizione: "Opposizione",
  altro: "Altro",
};

const CAMPI: { chiave: string; testo: string; segnaposto: string }[] = [
  { chiave: "titolare_nome", testo: "Titolare (chi gestisce la piscina)", segnaposto: "Es. ASD Nuoto Sassocorvaro" },
  { chiave: "titolare_indirizzo", testo: "Sede", segnaposto: "Via …, 61028 Sassocorvaro Auditore (PU)" },
  { chiave: "titolare_piva", testo: "P. IVA / C.F.", segnaposto: "" },
  { chiave: "titolare_email", testo: "Email per la privacy", segnaposto: "privacy@…" },
  { chiave: "titolare_pec", testo: "PEC (facoltativa)", segnaposto: "" },
  { chiave: "titolare_telefono", testo: "Telefono (facoltativo)", segnaposto: "" },
  { chiave: "fornitore_nome", testo: "Fornitore dell'app (responsabile del trattamento)", segnaposto: "Nome e cognome / ditta" },
  { chiave: "fornitore_email", testo: "Email del fornitore", segnaposto: "" },
];

export default async function PrivacyAdminPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase, profilo } = await richiediStaff();
  const sp = await searchParams;
  const admin = profilo.ruolo === "admin";

  const [titolare, richRes, totRes, okRes, mktRes, consRes] = await Promise.all([
    leggiTitolare(),
    supabase.from("richieste_privacy").select("id, creata_il, utente_id, nome, tipo, testo, stato, esito, gestita_il").order("creata_il", { ascending: false }).limit(50),
    supabase.from("profili").select("id", { count: "exact", head: true }).eq("attivo", true),
    supabase.from("profili").select("id", { count: "exact", head: true }).eq("attivo", true).eq("privacy_versione", VERSIONE_PRIVACY),
    supabase.from("profili").select("id", { count: "exact", head: true }).eq("attivo", true).eq("marketing", true),
    supabase.from("consensi").select("id, creato_il, nome, tipo, versione, valore").order("creato_il", { ascending: false }).limit(30),
  ]);
  const richieste = (richRes.data ?? []) as Richiesta[];
  const aperte = richieste.filter((r) => r.stato === "aperta");
  const chiuse = richieste.filter((r) => r.stato === "chiusa");
  const consensi = (consRes.data ?? []) as { id: number; creato_il: string; nome: string | null; tipo: string; versione: string; valore: boolean }[];
  const mancano = !titolare.titolare_nome || !titolare.titolare_email || !titolare.titolare_indirizzo;
  const giorniPassati = (d: string) => Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000);

  return (
    <>
      <Titolo>Privacy</Titolo>
      <Avviso errore={parametro(sp.errore)} ok={parametro(sp.ok)} />

      {mancano && (
        <p className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          ⚠️ Mancano i dati del titolare: nell&apos;<Link href="/privacy" className="underline">informativa</Link> compaiono dei
          segnaposto gialli. Completa il modulo qui sotto.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ---------- Richieste ---------- */}
        <Card className="lg:col-span-2">
          <h2 className="mb-1 font-semibold">
            Richieste dei clienti {aperte.length > 0 && <Badge tono="attenzione">{aperte.length} aperte</Badge>}
          </h2>
          <p className="mb-4 text-sm text-slate-600">
            Per legge vanno evase <strong>entro 30 giorni</strong>. Per una cancellazione: scarica prima i dati (se servono), poi elimina
            l&apos;account dalla scheda del cliente e chiudi qui la richiesta scrivendo cosa hai fatto.
          </p>
          {aperte.length === 0 ? (
            <p className="text-sm text-slate-500">Nessuna richiesta aperta.</p>
          ) : (
            <ul className="space-y-3">
              {aperte.map((r) => (
                <li key={r.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">
                      {TIPI[r.tipo] ?? r.tipo} · {r.nome ?? "Cliente eliminato"}
                    </p>
                    <Badge tono={giorniPassati(r.creata_il) > 20 ? "attenzione" : "neutro"}>
                      {etichettaGiorno(r.creata_il)} · mancano {Math.max(0, 30 - giorniPassati(r.creata_il))} giorni
                    </Badge>
                  </div>
                  {r.testo && <p className="mt-1 text-sm text-slate-600">“{r.testo}”</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.utente_id && (
                      <>
                        <Link href={`/admin/utenti/${r.utente_id}`} className={bottoneSecondario}>Scheda cliente</Link>
                        <a href={`/admin/utenti/${r.utente_id}/dati`} className={bottoneSecondario}>📥 Scarica i suoi dati</a>
                      </>
                    )}
                  </div>
                  {admin && (
                    <form action={chiudiRichiesta} className="mt-3 flex flex-wrap gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <input name="esito" required placeholder="Cosa hai fatto (es. account eliminato il 12/12)" className={`${campo} flex-1`} />
                      <BottoneInvio className={bottone}>Chiudi richiesta</BottoneInvio>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
          {chiuse.length > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-slate-600">Richieste chiuse ({chiuse.length})</summary>
              <ul className="mt-2 space-y-1">
                {chiuse.map((r) => (
                  <li key={r.id}>
                    {TIPI[r.tipo] ?? r.tipo} · {r.nome ?? "—"} · chiusa {r.gestita_il ? etichettaGiorno(r.gestita_il) : ""}: {r.esito}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Card>

        {/* ---------- Titolare ---------- */}
        <Card>
          <h2 className="mb-1 font-semibold">Dati nei documenti</h2>
          <p className="mb-4 text-sm text-slate-600">
            Compaiono in <Link href="/privacy" className="text-vasca underline">informativa</Link>,{" "}
            <Link href="/condizioni" className="text-vasca underline">condizioni d&apos;uso</Link> e{" "}
            <Link href="/cookie" className="text-vasca underline">cookie</Link>.
          </p>
          <form action={salvaTitolare} className="space-y-3">
            {CAMPI.map((c) => (
              <div key={c.chiave}>
                <label className={etichetta} htmlFor={c.chiave}>{c.testo}</label>
                <input
                  id={c.chiave}
                  name={c.chiave}
                  defaultValue={titolare[c.chiave as keyof typeof titolare]}
                  placeholder={c.segnaposto}
                  disabled={!admin}
                  className={campo}
                />
              </div>
            ))}
            {admin && <BottoneInvio className={`${bottone} w-full`}>Salva</BottoneInvio>}
          </form>
        </Card>

        {/* ---------- Consensi ---------- */}
        <Card>
          <h2 className="mb-1 font-semibold">Consensi</h2>
          <p className="mb-4 text-sm text-slate-600">
            Versione in vigore: <strong>{VERSIONE_PRIVACY}</strong>. Accettata da <strong>{okRes.count ?? 0}</strong> account attivi su{" "}
            {totRes.count ?? 0}; gli altri la vedranno al prossimo accesso. Consenso alle promozioni: <strong>{mktRes.count ?? 0}</strong>.
          </p>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Ultimi registrati</p>
          <ul className="divide-y divide-slate-100 text-sm">
            {consensi.map((c) => (
              <li key={c.id} className="flex justify-between gap-2 py-1.5">
                <span>
                  {c.nome ?? "—"} · {c.tipo}
                  {c.tipo === "marketing" ? (c.valore ? " sì" : " no") : ""}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  {etichettaGiorno(c.creato_il)} {oraDi(c.creato_il)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
