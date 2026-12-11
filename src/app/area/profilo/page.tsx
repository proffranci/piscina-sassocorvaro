import Link from "next/link";
import { AttivaNotifiche } from "@/components/AttivaNotifiche";
import { LinkLegali } from "@/components/DocumentoLegale";
import { BottoneInvio } from "@/components/BottoneInvio";
import { Avviso, Badge, Card, bottone, bottoneSecondario, campo, etichetta, parametro, type SearchParams } from "@/components/ui";
import { aggiornaPreferenze, cambiaMarketing, richiediCambio, richiestaPrivacy } from "../actions";
import { richiediUtente } from "@/lib/sessione";
import { data as formattaData, euro, nomeGiorno, ora } from "@/lib/formato";
import { SELECT_PAGAMENTO, numeroRicevuta, type Pagamento } from "@/lib/pagamenti";
import { SELECT_ABBONAMENTI, type Abbonamento } from "../dati";

type Orario = { id: string; corso_id: string; giorno_settimana: number; ora_inizio: string; corsi: { nome: string } | null };
type Richiesta = {
  id: string;
  abbonamento_id: string;
  orario_vecchio_id: string;
  orario_nuovo_id: string;
  stato: "in_attesa" | "approvata" | "rifiutata";
  risposta: string | null;
  creata_il: string;
};

export default async function ProfiloPage({ searchParams }: { searchParams: SearchParams }) {
  const { supabase, profilo } = await richiediUtente();
  const sp = await searchParams;
  const oggiData = new Date().toISOString().slice(0, 10);

  const [abbRes, orariRes, richiesteRes, pagRes] = await Promise.all([
    supabase.from("abbonamenti").select(SELECT_ABBONAMENTI).gte("data_fine", oggiData).order("data_inizio"),
    supabase.from("orari_corso").select("id, corso_id, giorno_settimana, ora_inizio, corsi(nome)").eq("attivo", true).order("giorno_settimana").order("ora_inizio"),
    supabase
      .from("richieste_cambio")
      .select("id, abbonamento_id, orario_vecchio_id, orario_nuovo_id, stato, risposta, creata_il")
      .eq("utente_id", profilo.id)
      .order("creata_il", { ascending: false })
      .limit(10),
    supabase.from("pagamenti").select(SELECT_PAGAMENTO).eq("utente_id", profilo.id).eq("annullato", false).order("pagato_il", { ascending: false }).limit(10),
  ]);
  const pagamenti = (pagRes.data ?? []) as unknown as Pagamento[];
  const abbonamenti = (abbRes.data ?? []) as unknown as Abbonamento[];
  const orari = (orariRes.data ?? []) as unknown as Orario[];
  const richieste = (richiesteRes.data ?? []) as unknown as Richiesta[];
  const nomeOrario = (id: string) => {
    const o = orari.find((x) => x.id === id);
    return o ? `${nomeGiorno(o.giorno_settimana)} ${ora(o.ora_inizio)}` : "orario non più attivo";
  };

  return (
    <>
      <h1 className="mb-5 text-2xl font-bold">Il tuo profilo</h1>
      <Avviso errore={parametro(sp.errore)} ok={parametro(sp.ok)} />
      <AttivaNotifiche chiavePubblica={process.env.VAPID_PUBLIC_KEY?.trim() || null} />

      <Card className="mb-8">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Nome</dt>
            <dd className="font-medium">{profilo.nome} {profilo.cognome}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="break-all font-medium">{profilo.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Telefono</dt>
            <dd className="font-medium">{profilo.telefono ?? "—"}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-sm">
            {profilo.nome_utente ? (
              <>
                Accedi con <strong className="font-mono">{profilo.nome_utente}</strong>
              </>
            ) : (
              "Accedi con la tua email"
            )}
          </p>
          <Link href="/cambia-password" className={bottoneSecondario}>
            🔑 Cambia password
          </Link>
        </div>
        <p className="mt-3 text-xs text-slate-500">Per modificare nome ed email chiedi in reception.</p>
      </Card>

      {/* Preferenza di contatto: la sceglie il cliente */}
      <Card className="mb-8">
        <h2 className="mb-1 font-semibold">Come preferisci ricevere gli avvisi?</h2>
        <p className="mb-4 text-sm text-slate-600">
          Promemoria per confermare le lezioni, scadenze e comunicazioni della piscina.
        </p>
        <form action={aggiornaPreferenze} className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex min-h-[44px] items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm has-[:checked]:border-acqua has-[:checked]:bg-schiuma">
              <input type="radio" name="canale_notifica" value="app" defaultChecked={profilo.canale_notifica !== "whatsapp"} className="mt-1" />
              <span>
                <strong>🔔 Nell&apos;app</strong>
                <span className="block text-xs text-slate-500">Avvisi qui e notifiche sul telefono (attivale qui sopra)</span>
              </span>
            </label>
            <label className="flex min-h-[44px] items-start gap-2 rounded-lg border border-slate-200 p-3 text-sm has-[:checked]:border-acqua has-[:checked]:bg-schiuma">
              <input type="radio" name="canale_notifica" value="whatsapp" defaultChecked={profilo.canale_notifica === "whatsapp"} className="mt-1" />
              <span>
                <strong>💬 Su WhatsApp</strong>
                <span className="block text-xs text-slate-500">La reception ti scrive su WhatsApp</span>
              </span>
            </label>
          </div>
          <div>
            <label className={etichetta} htmlFor="telefono">Telefono (per WhatsApp)</label>
            <input id="telefono" name="telefono" type="tel" inputMode="tel" defaultValue={profilo.telefono ?? ""} placeholder="+39 333 1234567" className={campo} />
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="consenso_whatsapp" defaultChecked={profilo.consenso_whatsapp} className="mt-1" />
            <span>Acconsento a ricevere messaggi WhatsApp dalla Piscina di Sassocorvaro</span>
          </label>
          <BottoneInvio className={`${bottone} w-full sm:w-auto`}>Salva preferenza</BottoneInvio>
        </form>
      </Card>

        {abbonamenti.length > 0 && (
          <>
            <h2 className="mb-3 text-lg font-semibold">Il tuo abbonamento</h2>
            <div className="space-y-3">
              {abbonamenti.map((a) => {
                const orari = a.abbonamenti_orari
                  .map((x) => x.orari_corso)
                  .filter((o): o is NonNullable<typeof o> => !!o)
                  .sort((x, y) => x.giorno_settimana - y.giorno_settimana);
                return (
                  <Card key={a.id}>
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold">{a.tipo}</p>
                      {!a.pagato && <Badge tono="attenzione">da saldare</Badge>}
                    </div>
                    <p className="text-sm text-slate-600">
                      Valido dal {formattaData(a.data_inizio)} al {formattaData(a.data_fine)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {orari.map((o, i) => (
                        <span key={i} className="rounded-lg bg-schiuma px-3 py-1.5 text-sm">
                          {o.corsi?.nome} · <strong>{nomeGiorno(o.giorno_settimana)}</strong> alle {ora(o.ora_inizio)}
                        </span>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      {/* ---------- Cambio giorno ---------- */}
      {abbonamenti.map((a) => {
        const miei = a.abbonamenti_orari.map((x) => x.orari_corso).filter((o): o is NonNullable<typeof o> => !!o);
        if (miei.length === 0) return null;
        const mieiId = new Set(miei.map((o) => o.id));
        // Solo orari dello stesso corso
        const alternative = orari.filter((o) => o.corso_id === miei[0].corso_id && !mieiId.has(o.id));
        const inAttesa = richieste.find((r) => r.abbonamento_id === a.id && r.stato === "in_attesa");
        const ultima = richieste.find((r) => r.abbonamento_id === a.id && r.stato !== "in_attesa");
        return (
          <Card key={`cambio-${a.id}`} className="mb-8">
            <h2 className="mb-1 font-semibold">Vuoi cambiare un giorno fisso?</h2>
            {inAttesa ? (
              <p className="text-sm text-amber-800">
                ⏳ Richiesta in attesa: {nomeOrario(inAttesa.orario_vecchio_id)} → {nomeOrario(inAttesa.orario_nuovo_id)}. Ti
                risponderemo tra gli Avvisi.
              </p>
            ) : (
              <>
                {ultima && (
                  <p className={`mb-3 text-sm ${ultima.stato === "approvata" ? "text-emerald-700" : "text-slate-600"}`}>
                    Ultima richiesta {ultima.stato === "approvata" ? "approvata ✓" : "non accettata"}
                    {ultima.risposta ? `: "${ultima.risposta}"` : "."}
                  </p>
                )}
                <p className="mb-4 text-sm text-slate-600">Scegli quale giorno cambiare e il nuovo orario: la reception approverà la richiesta.</p>
                <form action={richiediCambio} className="grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="abbonamento_id" value={a.id} />
                  <div>
                    <label className={etichetta} htmlFor={`vecchio-${a.id}`}>Giorno da cambiare</label>
                    <select id={`vecchio-${a.id}`} name="vecchio" required className={campo}>
                      {miei.map((o) => (
                        <option key={o.id} value={o.id}>
                          {nomeGiorno(o.giorno_settimana)} {ora(o.ora_inizio)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={etichetta} htmlFor={`nuovo-${a.id}`}>Nuovo orario</label>
                    <select id={`nuovo-${a.id}`} name="nuovo" required className={campo} defaultValue="">
                      <option value="" disabled>
                        Scegli…
                      </option>
                      {alternative.map((o) => (
                        <option key={o.id} value={o.id}>
                          {nomeGiorno(o.giorno_settimana)} {ora(o.ora_inizio)} · {o.corsi?.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className={etichetta} htmlFor={`nota-${a.id}`}>Nota (facoltativa)</label>
                    <input id={`nota-${a.id}`} name="nota" maxLength={300} placeholder="Es. il martedì lavoro fino a tardi" className={campo} />
                  </div>
                  <div className="sm:col-span-2">
                    <BottoneInvio className={`${bottone} w-full sm:w-auto`}>Invia richiesta</BottoneInvio>
                  </div>
                </form>
              </>
            )}
          </Card>
        );
      })}

      {abbonamenti.length === 0 && (
        <Card className="mb-8">
          <p className="text-sm text-slate-600">Non hai abbonamenti attivi. Chiedi informazioni in reception.</p>
        </Card>
      )}

      {pagamenti.length > 0 && (
        <Card className="mb-8">
          <h2 className="mb-3 font-semibold">I tuoi pagamenti</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {pagamenti.map((p) => (
              <li key={p.id}>
                <Link href={`/ricevuta/${p.id}`} className="flex min-h-[48px] items-center justify-between gap-2 py-2">
                  <span>
                    {p.descrizione}
                    <span className="block text-xs text-slate-500">
                      {formattaData(p.pagato_il)} · ricevuta n. {numeroRicevuta(p)}
                    </span>
                  </span>
                  <span className="font-semibold tabular-nums">{euro(p.importo)} 🧾</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* ---------- Privacy e dati ---------- */}
      <Card className="mb-8" >
        <h2 id="privacy" className="mb-1 scroll-mt-24 font-semibold">Privacy e dati</h2>
        <p className="mb-4 text-sm text-slate-600">
          {profilo.privacy_accettata_il
            ? `Hai accettato informativa e condizioni il ${formattaData(profilo.privacy_accettata_il)}.`
            : "Informativa e condizioni d'uso."}{" "}
          <Link href="/privacy" className="text-vasca underline">Informativa</Link> ·{" "}
          <Link href="/condizioni" className="text-vasca underline">Condizioni</Link>
        </p>

        <div className="space-y-4">
          <form action={cambiaMarketing} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-schiuma p-3 text-sm">
            <input type="hidden" name="marketing" value={profilo.marketing ? "no" : "si"} />
            <span>
              Novità e promozioni: <strong>{profilo.marketing ? "sì, le ricevo" : "no"}</strong>
            </span>
            <BottoneInvio className={bottoneSecondario}>{profilo.marketing ? "Non le voglio più" : "Voglio riceverle"}</BottoneInvio>
          </form>

          <a href="/area/profilo/miei-dati" className={`${bottoneSecondario} w-full`} download>
            📥 Scarica una copia dei miei dati
          </a>

          <details className="rounded-xl border border-slate-200 p-3">
            <summary className="cursor-pointer text-sm font-medium">Chiedi di cancellare o correggere i tuoi dati</summary>
            <form action={richiestaPrivacy} className="mt-3 space-y-3">
              <select name="tipo" defaultValue="cancellazione" className={campo} aria-label="Tipo di richiesta">
                <option value="cancellazione">Cancellare il mio account e i miei dati</option>
                <option value="rettifica">Correggere dei dati sbagliati</option>
                <option value="limitazione">Limitare l&apos;uso dei miei dati</option>
                <option value="opposizione">Oppormi a un trattamento</option>
                <option value="altro">Altro</option>
              </select>
              <textarea name="testo" rows={3} maxLength={1000} placeholder="Scrivi i dettagli (facoltativo)" className={campo} />
              <p className="text-xs text-slate-500">
                La piscina ti risponde entro 30 giorni. Le ricevute dei pagamenti vanno conservate per legge 10 anni anche dopo la
                cancellazione.
              </p>
              <BottoneInvio className={`${bottoneSecondario} w-full`}>Invia la richiesta</BottoneInvio>
            </form>
          </details>
        </div>
      </Card>

      <form action="/esci" method="post" className="mt-8">
        <BottoneInvio className={`${bottoneSecondario} w-full`}>Esci dall&apos;account</BottoneInvio>
      </form>
      <LinkLegali className="mt-6" />
    </>
  );
}
