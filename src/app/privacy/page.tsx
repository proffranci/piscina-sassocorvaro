import { Dato, DocumentoLegale } from "@/components/DocumentoLegale";
import { leggiTitolare } from "@/lib/privacy";

export const metadata = { title: "Informativa privacy · Piscina Sassocorvaro" };
export const dynamic = "force-dynamic";

// Informativa ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679 (GDPR).
// BOZZA: va fatta verificare dal consulente privacy della piscina prima dell'uso.
export default async function InformativaPage() {
  const t = await leggiTitolare();

  return (
    <DocumentoLegale titolo="Informativa sul trattamento dei dati personali">
      <p>
        Questa informativa spiega come vengono usati i tuoi dati quando utilizzi l&apos;app di prenotazione e gestione della piscina
        (prenotazioni, abbonamenti, ingressi, pagamenti e avvisi), come previsto dagli articoli 13 e 14 del Regolamento (UE) 2016/679
        (&quot;GDPR&quot;) e dal D.Lgs. 196/2003 (Codice privacy).
      </p>

      <h2>1. Chi tratta i tuoi dati</h2>
      <p>
        <strong>Titolare del trattamento</strong> è <Dato v={t.titolare_nome} segnaposto="ragione sociale del gestore della piscina" />,{" "}
        <Dato v={t.titolare_indirizzo} segnaposto="indirizzo" />, P. IVA / C.F. <Dato v={t.titolare_piva} segnaposto="P. IVA" />, email{" "}
        <Dato v={t.titolare_email} segnaposto="email" />
        {t.titolare_pec && <>, PEC {t.titolare_pec}</>}
        {t.titolare_telefono && <>, tel. {t.titolare_telefono}</>}.
      </p>
      <p>
        L&apos;app è fornita e mantenuta da <Dato v={t.fornitore_nome} segnaposto="nome del fornitore dell'app" />, che tratta i dati solo
        per conto del titolare e secondo le sue istruzioni, come <strong>responsabile del trattamento</strong> (art. 28 GDPR).
      </p>

      <h2>2. Quali dati trattiamo</h2>
      <ul>
        <li>
          <strong>Dati anagrafici e di contatto</strong>: nome, cognome, nome utente, email, telefono, canale preferito per gli avvisi.
        </li>
        <li>
          <strong>Dati del servizio</strong>: abbonamenti, carnet, prenotazioni, conferme e disdette, lezioni frequentate, corsia
          assegnata.
        </li>
        <li>
          <strong>Dati di ingresso</strong>: data e ora degli ingressi in struttura, codice personale del QR o numero della tessera o
          braccialetto.
        </li>
        <li>
          <strong>Dati amministrativi</strong>: importi, date e modalità dei pagamenti, numeri delle ricevute.
        </li>
        <li>
          <strong>Dati tecnici</strong>: dati di accesso all&apos;account (password conservata solo in forma cifrata), iscrizione alle
          notifiche push del dispositivo, registri tecnici dei server.
        </li>
      </ul>
      <p>
        L&apos;app <strong>non</strong> raccoglie dati sanitari (ad esempio certificati medici), dati di pagamento come numeri di carta
        né dati di localizzazione.
      </p>

      <h2>3. Perché li trattiamo e su quale base giuridica</h2>
      <table>
        <thead>
          <tr>
            <th>Finalità</th>
            <th>Base giuridica</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Gestire account, abbonamenti, prenotazioni, ingressi e avvisi di servizio (es. conferme, lezioni annullate, scadenze)</td>
            <td>Esecuzione del contratto di cui sei parte (art. 6.1.b GDPR)</td>
          </tr>
          <tr>
            <td>Registrare pagamenti e ricevute e conservarli</td>
            <td>Obblighi di legge contabili e fiscali (art. 6.1.c GDPR)</td>
          </tr>
          <tr>
            <td>Controllare gli accessi alla struttura, prevenire abusi (es. QR usati da altri), garantire la sicurezza dell&apos;app e dei dati</td>
            <td>Legittimo interesse del titolare (art. 6.1.f GDPR)</td>
          </tr>
          <tr>
            <td>Inviarti comunicazioni promozionali, novità e offerte</td>
            <td>Il tuo consenso, facoltativo e revocabile in ogni momento dal Profilo (art. 6.1.a GDPR)</td>
          </tr>
        </tbody>
      </table>
      <p>
        I dati del punto 2 sono necessari per usare il servizio: senza di essi non è possibile prenotare né entrare con l&apos;app. Il
        consenso alle comunicazioni promozionali invece è facoltativo e negarlo non cambia nulla nel servizio.
      </p>

      <h2>4. Come li trattiamo</h2>
      <p>
        I dati sono trattati con strumenti informatici, con accesso protetto da password e consentito solo al personale autorizzato
        della piscina, impegnato alla riservatezza, e al fornitore dell&apos;app per l&apos;assistenza. Ogni persona vede solo i propri
        dati. Le comunicazioni con l&apos;app sono cifrate (HTTPS) e i dati vengono salvati con copie di sicurezza cifrate.
      </p>
      <p>Non vengono prese decisioni basate unicamente su trattamenti automatizzati né viene fatta profilazione.</p>

      <h2>5. A chi possono essere comunicati</h2>
      <ul>
        <li>Al personale della piscina autorizzato al trattamento.</li>
        <li>Al fornitore dell&apos;app, responsabile del trattamento.</li>
        <li>
          Ai fornitori dei servizi tecnici che ospitano l&apos;app, come sub-responsabili: database e autenticazione (Supabase), hosting
          del sito (Vercel), servizi di notifica dei sistemi operativi (Apple, Google, Mozilla) per i soli avvisi push.
        </li>
        <li>A consulenti contabili e fiscali e alle autorità, quando previsto dalla legge.</li>
      </ul>
      <p>I dati non vengono venduti né diffusi.</p>

      <h2>6. Trasferimenti fuori dall&apos;Unione Europea</h2>
      <p>
        Alcuni fornitori tecnici hanno sede negli Stati Uniti. In questi casi il trasferimento avviene sulla base della decisione di
        adeguatezza della Commissione europea per il quadro UE-USA per la protezione dei dati (Data Privacy Framework) o delle clausole
        contrattuali standard approvate dalla Commissione (art. 46 GDPR).
      </p>

      <h2>7. Per quanto tempo li conserviamo</h2>
      <ul>
        <li>Dati dell&apos;account: finché l&apos;account è attivo; dopo la cancellazione vengono eliminati.</li>
        <li>Prenotazioni, lezioni frequentate e registro degli ingressi: 24 mesi, poi cancellati automaticamente.</li>
        <li>Avvisi ricevuti nell&apos;app: 12 mesi.</li>
        <li>Pagamenti e ricevute: 10 anni, come richiesto dalle norme sulla conservazione delle scritture contabili (art. 2220 c.c.).</li>
        <li>Registro dei consensi e delle richieste privacy: per il tempo necessario a dimostrare il rispetto della normativa.</li>
        <li>Copie di sicurezza (backup): al massimo 90 giorni.</li>
      </ul>

      <h2>8. I tuoi diritti</h2>
      <p>In ogni momento puoi chiedere al titolare:</p>
      <ul>
        <li>di accedere ai tuoi dati e riceverne una copia (artt. 15 e 20): dal Profilo puoi scaricarla subito;</li>
        <li>di correggerli (art. 16), cancellarli (art. 17) o limitarne il trattamento (art. 18);</li>
        <li>di opporti ai trattamenti basati sul legittimo interesse (art. 21);</li>
        <li>di revocare il consenso alle comunicazioni promozionali, senza conseguenze sui trattamenti già fatti.</li>
      </ul>
      <p>
        Puoi fare le richieste dall&apos;app (Profilo → Privacy e dati) oppure scrivendo a{" "}
        <Dato v={t.titolare_email} segnaposto="email del titolare" />. Riceverai risposta entro un mese. Hai anche il diritto di
        proporre reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).
      </p>

      <h2>9. Minori</h2>
      <p>
        L&apos;account di un minore di 14 anni viene creato e gestito da un genitore o da chi ne esercita la responsabilità genitoriale,
        che riceve questa informativa e accetta le condizioni d&apos;uso al suo posto (art. 2-quinquies del Codice privacy).
      </p>

      <h2>10. Modifiche</h2>
      <p>
        Se questa informativa cambierà in modo rilevante, l&apos;app te lo mostrerà al primo accesso successivo e potrai leggerla prima di
        continuare.
      </p>
    </DocumentoLegale>
  );
}
