import { Dato, DocumentoLegale } from "@/components/DocumentoLegale";
import { leggiTitolare } from "@/lib/privacy";

export const metadata = { title: "Condizioni d'uso · Piscina Sassocorvaro" };
export const dynamic = "force-dynamic";

// Condizioni d'uso dell'app (il regolamento della piscina resta valido a parte).
// BOZZA: va fatta verificare da un legale prima dell'uso.
export default async function CondizioniPage() {
  const t = await leggiTitolare();

  return (
    <DocumentoLegale titolo="Condizioni d'uso dell'app">
      <p>
        Queste condizioni regolano l&apos;uso dell&apos;app di prenotazione e gestione della piscina messa a disposizione da{" "}
        <Dato v={t.titolare_nome} segnaposto="gestore della piscina" /> (&quot;il gestore&quot;). Il regolamento interno della piscina e
        le condizioni di abbonamento firmate in struttura restano validi; in caso di contrasto prevalgono questi ultimi.
      </p>

      <h2>1. Account</h2>
      <ul>
        <li>L&apos;account viene creato dalla reception ed è personale: non si può cedere né condividere.</li>
        <li>
          Sei responsabile della riservatezza della password e del tuo QR di ingresso. Se pensi che qualcuno li conosca, cambia la
          password e crea un nuovo QR dalla pagina Tessera, oppure avvisa la reception.
        </li>
        <li>I dati che inserisci o che comunichi alla reception devono essere veri e aggiornati.</li>
      </ul>

      <h2>2. Prenotazioni, conferme e disdette</h2>
      <ul>
        <li>
          Le regole di ogni corso (fino a quando si conferma, fino a quando si disdice, con quanto anticipo si prenota, posti e corsie)
          sono indicate nell&apos;app e possono cambiare da corso a corso.
        </li>
        <li>
          Se un abbonato non conferma entro l&apos;orario indicato, il suo posto può essere assegnato ad altri. Una disdetta oltre il limite
          indicato si fa contattando la reception.
        </li>
        <li>
          Il gestore può annullare, spostare o ridurre una lezione (ad esempio per guasti, gare o motivi di sicurezza): chi è prenotato
          riceve un avviso nell&apos;app. Restano valide le condizioni dell&apos;abbonamento per eventuali recuperi.
        </li>
      </ul>

      <h2>3. Ingresso in struttura</h2>
      <ul>
        <li>
          All&apos;ingresso la reception legge il QR personale o la tessera e registra l&apos;ingresso. Il QR non contiene dati personali,
          ma solo un codice casuale.
        </li>
        <li>Usare il QR o la tessera di un&apos;altra persona non è consentito e può comportare la sospensione dell&apos;account.</li>
      </ul>

      <h2>4. Pagamenti</h2>
      <ul>
        <li>L&apos;app non effettua pagamenti online: si paga in reception con le modalità accettate dal gestore.</li>
        <li>
          Le ricevute visibili nell&apos;app sono ricevute di pagamento non fiscali; i documenti fiscali vengono emessi dal gestore secondo
          la normativa.
        </li>
      </ul>

      <h2>5. Disponibilità del servizio</h2>
      <p>
        Il gestore si impegna a mantenere l&apos;app funzionante, ma non può garantire che sia sempre disponibile e senza errori: possono
        esserci interruzioni per manutenzione, aggiornamenti o problemi dei fornitori tecnici. In questi casi le prenotazioni si
        gestiscono in reception. Resta ferma la responsabilità del gestore nei casi di dolo o colpa grave e in quelli previsti dalla legge,
        compreso il Codice del Consumo.
      </p>

      <h2>6. Uso corretto</h2>
      <p>
        Non è consentito usare l&apos;app in modo da danneggiarne il funzionamento, tentare di accedere ai dati di altre persone o
        aggirare le regole di prenotazione. In questi casi il gestore può sospendere l&apos;account, dopo averti avvisato quando possibile.
      </p>

      <h2>7. Privacy</h2>
      <p>
        I dati personali sono trattati come descritto nell&apos;<a href="/privacy">informativa privacy</a>.
      </p>

      <h2>8. Modifiche e contatti</h2>
      <p>
        Queste condizioni possono essere aggiornate: le modifiche rilevanti ti verranno mostrate nell&apos;app prima di continuare a usarla.
        Per qualsiasi domanda scrivi a <Dato v={t.titolare_email} segnaposto="email del titolare" />
        {t.titolare_telefono && <> o chiama il {t.titolare_telefono}</>}.
      </p>
      <p>
        Si applica la legge italiana. Per i consumatori il foro competente è quello del luogo di residenza o domicilio del consumatore.
      </p>
    </DocumentoLegale>
  );
}
