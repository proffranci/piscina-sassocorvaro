-- =====================================================================
--  Gestionale Piscina Sassocorvaro - PRIVACY (GDPR)
--   1) per usare l'app bisogna aver letto l'informativa e accettato le
--      condizioni d'uso (versione registrata, con data e ora: è la prova)
--   2) consenso FACOLTATIVO alle comunicazioni promozionali, revocabile
--   3) staff e admin si impegnano alla riservatezza
--   4) diritti dell'interessato: copia dei propri dati, richieste di
--      cancellazione/rettifica gestite dall'admin
--   5) conservazione: i dati vecchi si cancellano da soli ogni settimana
--  Da eseguire DOPO 0001-0016, in Supabase > SQL Editor > Run
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Cosa ha accettato ogni persona
-- ---------------------------------------------------------------------
alter table public.profili add column if not exists privacy_versione     text;        -- versione dei documenti accettata
alter table public.profili add column if not exists privacy_accettata_il timestamptz;
alter table public.profili add column if not exists marketing            boolean not null default false;
alter table public.profili add column if not exists riservatezza_il      timestamptz;  -- staff: impegno di riservatezza

-- Registro dei consensi: si aggiunge e basta, non si modifica (è la prova)
create table if not exists public.consensi (
  id         bigint generated always as identity primary key,
  creato_il  timestamptz not null default now(),
  utente_id  uuid references public.profili(id) on delete set null,
  nome       text,
  tipo       text not null check (tipo in ('informativa', 'condizioni', 'marketing', 'riservatezza')),
  versione   text not null,
  valore     boolean not null,
  dispositivo text
);
create index if not exists consensi_utente_idx on public.consensi (utente_id, creato_il desc);

alter table public.consensi enable row level security;
drop policy if exists "consensi: lettura" on public.consensi;
create policy "consensi: lettura" on public.consensi
  for select to authenticated using (utente_id = auth.uid() or public.is_staff());

-- Dati del titolare (la piscina) e del fornitore, da completare in Gestione > Privacy
insert into public.impostazioni (chiave, valore) values
  ('titolare_nome', ''),
  ('titolare_indirizzo', ''),
  ('titolare_piva', ''),
  ('titolare_email', ''),
  ('titolare_telefono', ''),
  ('titolare_pec', ''),
  ('fornitore_nome', ''),
  ('fornitore_email', '')
on conflict (chiave) do nothing;

-- Accettazione (al primo accesso e a ogni nuova versione dei documenti)
create or replace function public.accetta_privacy(
  p_versione     text,
  p_condizioni   boolean,
  p_marketing    boolean,
  p_riservatezza boolean,
  p_dispositivo  text default null
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_id    uuid := auth.uid();
  v_nome  text;
  v_staff boolean;
  v_disp  text := left(nullif(trim(p_dispositivo), ''), 200);
begin
  if v_id is null then
    raise exception 'Devi prima accedere';
  end if;
  if nullif(trim(p_versione), '') is null then
    raise exception 'Versione dei documenti mancante';
  end if;
  if not coalesce(p_condizioni, false) then
    raise exception 'Per usare l''app devi dichiarare di aver letto l''informativa e accettare le condizioni d''uso';
  end if;
  select nullif(trim(nome || ' ' || cognome), ''), ruolo in ('staff', 'admin')
    into v_nome, v_staff
    from public.profili where id = v_id;
  if v_staff and not coalesce(p_riservatezza, false) then
    raise exception 'Chi lavora in piscina deve impegnarsi alla riservatezza sui dati dei clienti';
  end if;

  insert into public.consensi (utente_id, nome, tipo, versione, valore, dispositivo) values
    (v_id, v_nome, 'informativa', p_versione, true, v_disp),
    (v_id, v_nome, 'condizioni',  p_versione, true, v_disp),
    (v_id, v_nome, 'marketing',   p_versione, coalesce(p_marketing, false), v_disp);
  if v_staff then
    insert into public.consensi (utente_id, nome, tipo, versione, valore, dispositivo)
    values (v_id, v_nome, 'riservatezza', p_versione, true, v_disp);
  end if;

  update public.profili
     set privacy_versione = p_versione,
         privacy_accettata_il = now(),
         marketing = coalesce(p_marketing, false),
         riservatezza_il = case when v_staff then now() else riservatezza_il end
   where id = v_id;
end;
$$;

-- Dare o togliere il consenso promozionale in qualsiasi momento
create or replace function public.cambia_marketing(p_valore boolean, p_versione text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Devi prima accedere';
  end if;
  insert into public.consensi (utente_id, nome, tipo, versione, valore)
  select id, nullif(trim(nome || ' ' || cognome), ''), 'marketing', coalesce(nullif(trim(p_versione), ''), 'n/d'), p_valore
    from public.profili where id = auth.uid();
  update public.profili set marketing = p_valore where id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------
-- 2) Richieste dell'interessato (cancellazione, rettifica, opposizione…)
--    Per legge vanno evase entro 1 mese (art. 12 GDPR)
-- ---------------------------------------------------------------------
create table if not exists public.richieste_privacy (
  id          bigint generated always as identity primary key,
  creata_il   timestamptz not null default now(),
  utente_id   uuid references public.profili(id) on delete set null,
  nome        text,
  tipo        text not null check (tipo in ('cancellazione', 'rettifica', 'limitazione', 'opposizione', 'altro')),
  testo       text,
  stato       text not null default 'aperta' check (stato in ('aperta', 'chiusa')),
  esito       text,
  gestita_da  uuid references public.profili(id) on delete set null,
  gestita_il  timestamptz
);
alter table public.richieste_privacy enable row level security;
drop policy if exists "richieste_privacy: lettura" on public.richieste_privacy;
create policy "richieste_privacy: lettura" on public.richieste_privacy
  for select to authenticated using (utente_id = auth.uid() or public.is_staff());

create or replace function public.richiedi_privacy(p_tipo text, p_testo text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_nome text;
begin
  if auth.uid() is null then
    raise exception 'Devi prima accedere';
  end if;
  if p_tipo not in ('cancellazione', 'rettifica', 'limitazione', 'opposizione', 'altro') then
    raise exception 'Tipo di richiesta non valido';
  end if;
  if exists (select 1 from public.richieste_privacy where utente_id = auth.uid() and tipo = p_tipo and stato = 'aperta') then
    raise exception 'Hai già una richiesta di questo tipo in corso: ti risponderemo al più presto';
  end if;
  select nullif(trim(nome || ' ' || cognome), '') into v_nome from public.profili where id = auth.uid();
  insert into public.richieste_privacy (utente_id, nome, tipo, testo)
  values (auth.uid(), v_nome, p_tipo, left(nullif(trim(p_testo), ''), 1000));

  -- Arriva nella campanella dello staff (e come notifica push)
  insert into public.attivita (tipo, descrizione, utente_id, autore_id, da_cliente)
  values ('privacy', 'Richiesta privacy (' || p_tipo || ') da ' || coalesce(v_nome, 'un cliente') || ': da evadere entro 30 giorni',
          auth.uid(), auth.uid(), true);
end;
$$;

create or replace function public.chiudi_richiesta_privacy(p_richiesta bigint, p_esito text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un amministratore può chiudere le richieste privacy';
  end if;
  if nullif(trim(p_esito), '') is null then
    raise exception 'Scrivi cosa è stato fatto (resta come prova)';
  end if;
  update public.richieste_privacy
     set stato = 'chiusa', esito = left(trim(p_esito), 1000), gestita_da = auth.uid(), gestita_il = now()
   where id = p_richiesta and stato = 'aperta';
  if not found then
    raise exception 'Richiesta non trovata o già chiusa';
  end if;
end;
$$;

-- ---------------------------------------------------------------------
-- 3) Copia dei dati di una persona (diritto di accesso e portabilità,
--    artt. 15 e 20): il cliente scarica i suoi, lo staff quelli di chiunque
-- ---------------------------------------------------------------------
create or replace function public.esporta_dati(p_utente uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_id uuid := coalesce(p_utente, auth.uid());
begin
  if auth.uid() is null then
    raise exception 'Devi prima accedere';
  end if;
  if v_id <> auth.uid() and not public.is_staff() then
    raise exception 'Operazione riservata allo staff';
  end if;

  return jsonb_build_object(
    'generato_il', now(),
    'profilo', (select to_jsonb(p) - 'codice_ingresso' from public.profili p where p.id = v_id),
    'email_accesso', (select email from auth.users where id = v_id),
    'abbonamenti', coalesce((select jsonb_agg(to_jsonb(a) order by a.data_inizio) from public.abbonamenti a where a.utente_id = v_id), '[]'::jsonb),
    'prenotazioni', coalesce((
      select jsonb_agg(jsonb_build_object('lezione', public.testo_lezione(p.lezione_id), 'tipo', p.tipo, 'stato', p.stato,
                                          'creata_il', p.creata_il, 'confermata_il', p.confermata_il, 'entrato_il', p.entrato_il)
                       order by p.creata_il)
        from public.prenotazioni p where p.utente_id = v_id), '[]'::jsonb),
    'ingressi', coalesce((select jsonb_agg(jsonb_build_object('quando', i.creato_il, 'esito', i.esito, 'motivo', i.motivo, 'messaggi', i.messaggi)
                                           order by i.creato_il)
                            from public.ingressi i where i.utente_id = v_id), '[]'::jsonb),
    'pagamenti', coalesce((select jsonb_agg(jsonb_build_object('ricevuta', x.numero || '/' || x.anno, 'data', x.pagato_il, 'importo', x.importo,
                                                                'modalita', x.metodo, 'descrizione', x.descrizione, 'annullato', x.annullato)
                                            order by x.pagato_il)
                             from public.pagamenti x where x.utente_id = v_id), '[]'::jsonb),
    'avvisi_ricevuti', coalesce((select jsonb_agg(jsonb_build_object('data', n.creata_il, 'titolo', n.titolo, 'testo', n.testo) order by n.creata_il)
                                   from public.notifiche n where n.utente_id = v_id), '[]'::jsonb),
    'consensi', coalesce((select jsonb_agg(jsonb_build_object('data', c.creato_il, 'tipo', c.tipo, 'versione', c.versione, 'valore', c.valore)
                                           order by c.creato_il)
                            from public.consensi c where c.utente_id = v_id), '[]'::jsonb),
    'richieste_privacy', coalesce((select jsonb_agg(to_jsonb(r) order by r.creata_il) from public.richieste_privacy r where r.utente_id = v_id), '[]'::jsonb)
  );
end;
$$;

-- ---------------------------------------------------------------------
-- 4) Conservazione: i dati non si tengono per sempre (art. 5, lett. e)
--    - avvisi ricevuti: 12 mesi
--    - cronologia attività e registro ingressi: 24 mesi
--    - lezioni passate con le loro prenotazioni: 24 mesi
--    - ricevute: 10 anni (obbligo di conservazione delle scritture, art. 2220 c.c.)
--    - registro dei consensi e richieste privacy: restano (servono come prova)
-- ---------------------------------------------------------------------
create or replace function public.pulizia_dati_scaduti()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_not int; v_att int; v_ing int; v_lez int; v_pag int;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Operazione riservata all''amministratore';
  end if;
  delete from public.notifiche where creata_il < now() - interval '12 months';
  get diagnostics v_not = row_count;
  delete from public.attivita where creata_il < now() - interval '24 months';
  get diagnostics v_att = row_count;
  -- Gli ingressi di un carnet ancora valido servono per contare quelli rimasti
  delete from public.ingressi i
   where i.creato_il < now() - interval '24 months'
     and (i.carnet_id is null or not exists (select 1 from public.abbonamenti a
                                              where a.id = i.carnet_id and a.data_fine >= current_date));
  get diagnostics v_ing = row_count;
  delete from public.lezioni where fine < now() - interval '24 months';
  get diagnostics v_lez = row_count;
  delete from public.pagamenti where pagato_il < current_date - interval '10 years';
  get diagnostics v_pag = row_count;
  return jsonb_build_object('notifiche', v_not, 'attivita', v_att, 'ingressi', v_ing, 'lezioni', v_lez, 'pagamenti', v_pag);
end;
$$;

-- Ogni domenica alle 3:30
select cron.schedule('pulizia-dati-scaduti', '30 3 * * 0', $$ select public.pulizia_dati_scaduti(); $$);

-- ---------------------------------------------------------------------
-- 5) Chi può chiamare cosa
-- ---------------------------------------------------------------------
revoke execute on function public.accetta_privacy(text, boolean, boolean, boolean, text) from public, anon;
revoke execute on function public.cambia_marketing(boolean, text)                      from public, anon;
revoke execute on function public.richiedi_privacy(text, text)                         from public, anon;
revoke execute on function public.chiudi_richiesta_privacy(bigint, text)               from public, anon;
revoke execute on function public.esporta_dati(uuid)                                   from public, anon;
revoke execute on function public.pulizia_dati_scaduti()                               from public, anon;
grant  execute on function public.accetta_privacy(text, boolean, boolean, boolean, text) to authenticated;
grant  execute on function public.cambia_marketing(boolean, text)                      to authenticated;
grant  execute on function public.richiedi_privacy(text, text)                         to authenticated;
grant  execute on function public.chiudi_richiesta_privacy(bigint, text)               to authenticated;
grant  execute on function public.esporta_dati(uuid)                                   to authenticated;
grant  execute on function public.pulizia_dati_scaduti()                               to authenticated;
