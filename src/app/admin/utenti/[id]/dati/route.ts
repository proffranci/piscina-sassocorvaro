import { NextResponse, type NextRequest } from "next/server";
import { getSessione, isStaff } from "@/lib/sessione";

// Copia dei dati di un cliente, per rispondere a una sua richiesta di accesso
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const sessione = await getSessione();
  if (!sessione?.profilo || !isStaff(sessione.profilo)) return new NextResponse("Non autorizzato", { status: 403 });
  const { id } = await params;
  const { data, error } = await sessione.supabase.rpc("esporta_dati", { p_utente: id });
  if (error) return new NextResponse("Esportazione non riuscita.", { status: 500 });
  const giorno = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="dati-cliente-${id.slice(0, 8)}-${giorno}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
