import { NextResponse } from "next/server";
import { getSessione } from "@/lib/sessione";

// "Scarica i miei dati" (diritto di accesso e portabilità, artt. 15 e 20 GDPR)
export async function GET() {
  const sessione = await getSessione();
  if (!sessione?.profilo) return new NextResponse("Devi prima accedere", { status: 401 });
  const { data, error } = await sessione.supabase.rpc("esporta_dati", { p_utente: null });
  if (error) return new NextResponse("Esportazione non riuscita, riprova.", { status: 500 });
  const giorno = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="miei-dati-piscina-${giorno}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
