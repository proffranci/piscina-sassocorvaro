"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { richiediUtente } from "@/lib/sessione";
import { testo } from "@/lib/formato";
import { messaggioDb } from "@/lib/errori";
import { VERSIONE_PRIVACY } from "@/lib/privacy";

function esito(tipo: "ok" | "errore", messaggio: string, pagina = "/area"): never {
  redirect(`${pagina}?${tipo}=${encodeURIComponent(messaggio)}`);
}

// Le regole (scadenza di conferma, posti liberi, "è davvero tua?") le controlla
// il database dentro le funzioni: qui ci limitiamo a chiamarle.

export async function conferma(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("conferma_presenza", { p_prenotazione: testo(formData, "id") });
  if (error) esito("errore", messaggioDb(error, "Conferma non riuscita, riprova."));
  esito("ok", "Presenza confermata, ci vediamo in vasca! 🚴");
}

export async function disdici(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("disdici_prenotazione", { p_prenotazione: testo(formData, "id") });
  if (error) esito("errore", messaggioDb(error, "Disdetta non riuscita, riprova."));
  esito("ok", "Fatto: il tuo posto è stato liberato per qualcun altro.");
}

export async function prenota(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("prenota_ingresso", { p_lezione: testo(formData, "lezione_id") });
  if (error) esito("errore", messaggioDb(error, "Prenotazione non riuscita, riprova."), testo(formData, "torna") === "/area/prenota" ? "/area/prenota" : "/area");
  esito("ok", "Prenotazione inviata! Il posto è tuo: riceverai la conferma della reception tra gli Avvisi.");
}

// Chiamata in automatico quando il cliente apre la pagina Avvisi:
// segna tutto come letto e aggiorna il pallino rosso del menu
export async function segnaLette() {
  const { supabase } = await richiediUtente();
  await supabase.rpc("segna_notifiche_lette");
  revalidatePath("/area", "layout");
}

// ---------- Notifiche push sul telefono ----------

type DatiIscrizione = { endpoint: string; p256dh: string; auth: string; dispositivo: string };

// Il telefono ha accettato le notifiche: salviamo il suo "indirizzo"
export async function salvaIscrizione(dati: DatiIscrizione) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("salva_iscrizione_push", {
    p_endpoint: dati.endpoint,
    p_p256dh: dati.p256dh,
    p_auth: dati.auth,
    p_dispositivo: dati.dispositivo,
  });
  return { ok: !error, errore: error ? messaggioDb(error, "Non sono riuscito ad attivare le notifiche.") : null };
}

export async function rimuoviIscrizione(endpoint: string) {
  const { supabase } = await richiediUtente();
  await supabase.rpc("rimuovi_iscrizione_push", { p_endpoint: endpoint });
  return { ok: true };
}

// "Mandami una prova": una notifica solo a sé stessi
export async function notificaDiProva() {
  const { profilo } = await richiediUtente();
  const { inviaPush } = await import("@/lib/push");
  const inviate = await inviaPush([profilo.id], {
    titolo: "Notifiche attive 🏊",
    testo: "Da ora riceverai qui i promemoria della piscina.",
    url: "/area/avvisi",
    tag: "prova",
  });
  return { inviate };
}

// Il cliente sceglie come preferisce essere avvisato (app o WhatsApp)
export async function aggiornaPreferenze(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("imposta_preferenze", {
    p_canale: testo(formData, "canale_notifica") === "whatsapp" ? "whatsapp" : "app",
    p_telefono: testo(formData, "telefono"),
    p_consenso_whatsapp: formData.get("consenso_whatsapp") === "on",
  });
  if (error) esito("errore", messaggioDb(error, "Non sono riuscito a salvare la preferenza."), "/area/profilo");
  esito("ok", "Preferenza salvata.", "/area/profilo");
}

// Il cliente chiede di cambiare uno dei suoi 2 giorni fissi
export async function richiediCambio(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("richiedi_cambio_giorno", {
    p_abbonamento: testo(formData, "abbonamento_id"),
    p_vecchio: testo(formData, "vecchio"),
    p_nuovo: testo(formData, "nuovo"),
    p_nota: testo(formData, "nota"),
  });
  if (error) esito("errore", messaggioDb(error, "Non sono riuscito a inviare la richiesta."), "/area/profilo");
  esito("ok", "Richiesta inviata alla reception: riceverai la risposta tra gli Avvisi.", "/area/profilo");
}

// Nuovo QR personale (quello vecchio non funziona più)
export async function rigeneraMioQr() {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("rigenera_codice_ingresso", { p_utente: null });
  if (error) esito("errore", messaggioDb(error, "Operazione non riuscita."), "/area/tessera");
  esito("ok", "Nuovo QR pronto: usa questo da ora in poi.", "/area/tessera");
}

// ---------- Privacy ----------
// Dare o togliere il consenso alle comunicazioni promozionali
export async function cambiaMarketing(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("cambia_marketing", {
    p_valore: formData.get("marketing") === "si",
    p_versione: VERSIONE_PRIVACY,
  });
  if (error) esito("errore", messaggioDb(error, "Non riuscito, riprova."), "/area/profilo");
  esito("ok", "Preferenza salvata.", "/area/profilo");
}

// Richiesta di cancellazione, rettifica, ecc.: la gestisce l'admin entro 30 giorni
export async function richiestaPrivacy(formData: FormData) {
  const { supabase } = await richiediUtente();
  const { error } = await supabase.rpc("richiedi_privacy", {
    p_tipo: String(formData.get("tipo") ?? ""),
    p_testo: String(formData.get("testo") ?? "").slice(0, 1000),
  });
  if (error) esito("errore", messaggioDb(error, "Richiesta non inviata, riprova."), "/area/profilo");
  esito("ok", "Richiesta inviata: ti risponderemo entro 30 giorni.", "/area/profilo");
}
