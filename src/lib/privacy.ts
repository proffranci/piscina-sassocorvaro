import "server-only";
import { creaClientAdmin } from "@/lib/supabase/admin";

// Versione dei documenti (informativa + condizioni d'uso).
// Se cambi qualcosa di importante nei testi, aggiorna questa data:
// al prossimo accesso tutti dovranno rileggere e accettare.
export const VERSIONE_PRIVACY = "2026-12-11";

export const CHIAVI_TITOLARE = [
  "titolare_nome",
  "titolare_indirizzo",
  "titolare_piva",
  "titolare_email",
  "titolare_telefono",
  "titolare_pec",
  "fornitore_nome",
  "fornitore_email",
] as const;

export type Titolare = Record<(typeof CHIAVI_TITOLARE)[number], string>;

// I dati del titolare servono anche nelle pagine pubbliche (senza login):
// li leggiamo con il client del server, solo queste chiavi.
export async function leggiTitolare(): Promise<Titolare> {
  const vuoto = Object.fromEntries(CHIAVI_TITOLARE.map((k) => [k, ""])) as Titolare;
  try {
    const { data } = await creaClientAdmin().from("impostazioni").select("chiave, valore").in("chiave", [...CHIAVI_TITOLARE]);
    for (const r of (data ?? []) as { chiave: keyof Titolare; valore: string }[]) vuoto[r.chiave] = r.valore ?? "";
  } catch {
    // senza database mostriamo i segnaposto
  }
  return vuoto;
}
