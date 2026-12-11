"use server";

import { redirect } from "next/navigation";
import { richiediStaff } from "@/lib/sessione";
import { messaggioDb } from "@/lib/errori";
import { testo } from "@/lib/formato";
import { CHIAVI_TITOLARE } from "@/lib/privacy";

const PAGINA = "/admin/privacy";
function vai(tipo: "ok" | "errore", messaggio: string): never {
  redirect(`${PAGINA}?${tipo}=${encodeURIComponent(messaggio)}`);
}

// I dati del titolare compaiono in informativa, condizioni e cookie
export async function salvaTitolare(formData: FormData) {
  const { supabase, profilo } = await richiediStaff();
  if (profilo.ruolo !== "admin") vai("errore", "Solo un amministratore può cambiare questi dati.");
  const righe = CHIAVI_TITOLARE.map((chiave) => ({ chiave, valore: testo(formData, chiave).slice(0, 300) }));
  if (!righe.find((r) => r.chiave === "titolare_nome")?.valore) vai("errore", "Scrivi almeno il nome del titolare (chi gestisce la piscina).");
  const { error } = await supabase.from("impostazioni").upsert(righe);
  if (error) vai("errore", "Salvataggio non riuscito.");
  vai("ok", "Dati salvati: informativa e condizioni sono aggiornate.");
}

// Chiude una richiesta dell'interessato scrivendo cosa è stato fatto
export async function chiudiRichiesta(formData: FormData) {
  const { supabase } = await richiediStaff();
  const { error } = await supabase.rpc("chiudi_richiesta_privacy", {
    p_richiesta: Number(testo(formData, "id")),
    p_esito: testo(formData, "esito"),
  });
  if (error) vai("errore", messaggioDb(error, "Operazione non riuscita."));
  vai("ok", "Richiesta chiusa.");
}
