# Backup del database

Il piano gratuito di Supabase **non fa backup**. Ci pensa il workflow
`.github/workflows/backup-database.yml`:

- **ogni notte** copia ruoli, struttura e dati (compresi gli account di accesso);
- **cifra** il file con AES-256 usando una passphrase che conosci solo tu;
- lo salva su GitHub per **30 giorni** e, se vuoi, anche sul **VPS** per **60 giorni**;
- se qualcosa va storto, GitHub ti manda una **email**.

> Il codice dell'app è già al sicuro su GitHub. Il backup serve per i **dati**.

## 1. Attivarlo (una volta sola, 10 minuti)

1. **Stringa di connessione** – Supabase → il progetto → pulsante **Connect** in alto →
   scheda *Connection string* → **Session pooler** (non "Direct connection": GitHub
   non raggiunge gli indirizzi IPv6). Copiala e al posto di `[YOUR-PASSWORD]` metti
   la password del database (se non la ricordi: Project Settings → Database →
   *Reset database password*; l'app non la usa, quindi cambiarla non rompe nulla).
2. **Passphrase** – inventane una lunga (es. 5-6 parole a caso) e **salvala nel
   portachiavi / password manager** e su un foglio in un posto sicuro.
   ⚠️ Senza la passphrase i backup **non si possono aprire**: nessuno può recuperarla.
3. GitHub → il repository → **Settings → Secrets and variables → Actions → New
   repository secret**, e crea:
   - `SUPABASE_DB_URL` = la stringa del punto 1
   - `BACKUP_PASSPHRASE` = la passphrase del punto 2
4. **Actions → Backup database → Run workflow** per provarlo subito: deve finire
   in verde e in fondo alla pagina dell'esecuzione compare il file
   `piscina-backup-….tar.gz.gpg`.

## 2. Seconda copia sul VPS (consigliata)

Una copia in un posto diverso da GitHub protegge anche se perdi l'account GitHub.
Sul VPS, da Terminale (`ssh francesco@IP-DEL-VPS`):

```bash
# un utente che serve SOLO a ricevere i backup
sudo adduser --disabled-password --gecos "" backup
sudo -u backup mkdir -p /home/backup/.ssh /home/backup/backup/piscina
sudo -u backup ssh-keygen -t ed25519 -N "" -f /home/backup/.ssh/da_github
sudo -u backup sh -c 'cat /home/backup/.ssh/da_github.pub >> /home/backup/.ssh/authorized_keys'
sudo chmod 700 /home/backup/.ssh && sudo chmod 600 /home/backup/.ssh/authorized_keys
sudo cat /home/backup/.ssh/da_github          # la CHIAVE PRIVATA: copiala nel segreto qui sotto
sudo rm /home/backup/.ssh/da_github /home/backup/.ssh/da_github.pub
```

Sul Mac, per l'impronta del server: `ssh-keyscan IP-DEL-VPS`

Poi crea altri quattro segreti su GitHub:

| Segreto | Valore |
|---|---|
| `BACKUP_VPS_HOST` | l'indirizzo IP del VPS |
| `BACKUP_VPS_USER` | `backup` |
| `BACKUP_VPS_SSH_KEY` | la chiave privata stampata sopra (tutto, comprese le righe `-----BEGIN…` e `-----END…`) |
| `BACKUP_VPS_KNOWN_HOSTS` | il risultato di `ssh-keyscan` |

Se `BACKUP_VPS_HOST` non c'è, il passo viene saltato.

## 3. Scaricare un backup e aprirlo

1. GitHub → **Actions → Backup database** → l'esecuzione del giorno → in fondo,
   **Artifacts** → scarica (arriva uno .zip che contiene il file `.gpg`).
   Dal VPS: `scp backup@IP-DEL-VPS:backup/piscina/NOME.tar.gz.gpg .`
2. Sul Mac (serve GnuPG: `brew install gnupg`):

```bash
gpg -d piscina-backup-AAAA-MM-GG_HHMM.tar.gz.gpg | tar -xz
```

Chiede la passphrase. Escono tre file: `roles.sql`, `schema.sql`, `data.sql`.

## 4. Ripristinare (in caso di disastro)

1. Crea un **nuovo progetto** Supabase (stessa regione) e prendi la sua stringa
   *Session pooler*.
2. Con `psql` (sul Mac: `brew install libpq`, poi `brew link --force libpq`):

```bash
psql --single-transaction -v ON_ERROR_STOP=1 \
  -f roles.sql -f schema.sql \
  -c "SET session_replication_role = replica" -f data.sql \
  --dbname "STRINGA-DEL-NUOVO-PROGETTO"
```

3. Su Vercel aggiorna le variabili `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY` con quelle del
   nuovo progetto e fai *Redeploy*.
4. Controlla che gli utenti riescano a entrare e che lezioni e abbonamenti ci siano.

## 5. Prova che funzionino (una volta al mese)

Un backup mai provato è solo una speranza. **Actions → Backup database → Run
workflow**, spunta **"prova a ripristinarlo"**: GitHub decifra il backup e lo
carica in un database usa-e-getta. Se finisce in verde, il backup è buono.

## Note importanti

- Il file su GitHub è cifrato, ma **rendi privato il repository** (Settings →
  General → in fondo, *Change visibility*): oggi chiunque vede il codice, e nei
  repository pubblici GitHub **spegne le esecuzioni programmate dopo 60 giorni
  senza modifiche**.
- La passphrase non va mai scritta nel codice né mandata via chat o email.
- I backup contengono dati personali: la loro durata (30/60 giorni) è indicata
  nell'informativa privacy (massimo 90 giorni). Se la cambi, aggiorna anche lì.
