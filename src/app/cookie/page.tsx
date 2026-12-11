import { Dato, DocumentoLegale } from "@/components/DocumentoLegale";
import { leggiTitolare } from "@/lib/privacy";

export const metadata = { title: "Cookie · Piscina Sassocorvaro" };
export const dynamic = "force-dynamic";

// L'app usa solo strumenti tecnici: per questi non serve il banner di consenso
// (Linee guida del Garante sui cookie, 10 giugno 2021), basta informare.
export default async function CookiePage() {
  const t = await leggiTitolare();
  return (
    <DocumentoLegale titolo="Cookie e strumenti tecnici">
      <p>
        L&apos;app usa <strong>solo cookie e strumenti tecnici</strong>, indispensabili per farla funzionare. Non usa cookie di
        profilazione, pubblicità o statistiche di terze parti e non traccia la tua navigazione su altri siti. Per questo non ti viene
        chiesto un consenso ai cookie.
      </p>
      <table>
        <thead>
          <tr>
            <th>Cosa</th>
            <th>A cosa serve</th>
            <th>Durata</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Cookie di sessione dell&apos;accesso (sb-…)</td>
            <td>Riconoscerti dopo l&apos;accesso, così non devi rientrare a ogni pagina</td>
            <td>Fino all&apos;uscita o alla scadenza della sessione</td>
          </tr>
          <tr>
            <td>Service worker e cache dell&apos;app</td>
            <td>Far funzionare l&apos;app installata sul telefono e le notifiche</td>
            <td>Finché l&apos;app resta installata</td>
          </tr>
          <tr>
            <td>Iscrizione alle notifiche push</td>
            <td>Mandarti gli avvisi, solo se li attivi tu</td>
            <td>Finché non le disattivi</td>
          </tr>
        </tbody>
      </table>
      <p>
        Puoi cancellare i cookie dalle impostazioni del browser: dovrai solo rientrare nell&apos;app. Per domande scrivi a{" "}
        <Dato v={t.titolare_email} segnaposto="email del titolare" />.
      </p>
    </DocumentoLegale>
  );
}
