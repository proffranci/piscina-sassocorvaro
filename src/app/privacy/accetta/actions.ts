"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSessione, isStaff } from "@/lib/sessione";
import { messaggioDb } from "@/lib/errori";
import { VERSIONE_PRIVACY } from "@/lib/privacy";

// Registra la presa visione dell'informativa, l'accettazione delle condizioni,
// il consenso facoltativo e (per lo staff) l'impegno di riservatezza
export async function accettaPrivacy(formData: FormData) {
  const sessione = await getSessione();
  if (!sessione?.profilo) redirect("/login");
  const { supabase, profilo } = sessione;

  const { error } = await supabase.rpc("accetta_privacy", {
    p_versione: VERSIONE_PRIVACY,
    p_condizioni: formData.get("condizioni") === "on",
    p_marketing: formData.get("marketing") === "on",
    p_riservatezza: formData.get("riservatezza") === "on",
    p_dispositivo: (await headers()).get("user-agent")?.slice(0, 200) ?? null,
  });
  if (error) redirect(`/privacy/accetta?errore=${encodeURIComponent(messaggioDb(error, "Non sono riuscito a salvare, riprova."))}`);
  redirect(isStaff(profilo) ? "/admin" : "/area");
}
