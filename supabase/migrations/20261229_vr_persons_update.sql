-- Villa Rudolf — registrace: oprava osoby bez mazání, počítadlo, sekce na TV
-- ==========================================================================
-- 1) vr_persons_update: host opraví už zapsanou osobu. Prázdné pole = beze změny.
--    Formulář tak nemusí nikomu ze skupiny ukazovat uložené datum narození, adresu
--    ani číslo dokladu (vr_persons_list je záměrně nevrací).
--    Osobu už nahlášenou cizinecké policii změnit nejde, stejně jako ji nejde smazat.
-- 2) vr_persons_list navíc vrací 'expected' (kolik lidí je v rezervaci) a u osoby
--    'reported'. Žádné osobní údaje navíc.
-- 3) vr_tv_event pouští sekci 'registrace' (tv/tv.js).
-- Pořadí nasazení: NEJDŘÍV tahle migrace, pak web. Starý web s ní funguje beze změny.

create or replace function public.vr_persons_update(
  p_token text, p_id uuid,
  p_first text default null, p_last text default null, p_birth date default null,
  p_citizenship text default null, p_doc text default null, p_doc_type text default null,
  p_res_street text default null, p_res_city text default null, p_res_country text default null,
  p_from date default null, p_to date default null)
returns json
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_bid    uuid;
  v_bk     record;
  v        public.vr_persons%rowtype;
  v_oldcit text;
  v_doc    text := nullif(btrim(coalesce(p_doc, '')), '');
  v_dtype  text := nullif(upper(btrim(coalesce(p_doc_type, ''))), '');
begin
  if btrim(coalesce(p_token, '')) = '' then
    return json_build_object('ok', false, 'error', 'token_required');
  end if;
  if p_id is null then
    return json_build_object('ok', false, 'error', 'id_required');
  end if;
  select booking_id into v_bid from public._vr_token_booking(p_token);
  if v_bid is null then
    return json_build_object('ok', false, 'error', 'token_invalid');
  end if;
  select b.arrival, b.departure into v_bk from public.vr_bookings b where b.id = v_bid;

  select * into v from public.vr_persons where id = p_id and booking_id = v_bid for update;
  if not found then
    return json_build_object('ok', false, 'error', 'not_found');
  end if;
  if v.ubyport_report_id is not null then
    return json_build_object('ok', false, 'error', 'already_reported');
  end if;

  v_oldcit            := v.citizenship;
  v.first_name        := coalesce(nullif(btrim(coalesce(p_first, '')), ''), v.first_name);
  v.last_name         := coalesce(nullif(btrim(coalesce(p_last, '')), ''), v.last_name);
  v.birth_date        := coalesce(p_birth, v.birth_date);
  v.citizenship       := coalesce(nullif(upper(btrim(coalesce(p_citizenship, ''))), ''), v.citizenship);
  v.residence_street  := coalesce(nullif(btrim(coalesce(p_res_street, '')), ''), v.residence_street);
  v.residence_city    := coalesce(nullif(btrim(coalesce(p_res_city, '')), ''), v.residence_city);
  v.residence_country := coalesce(nullif(upper(btrim(coalesce(p_res_country, ''))), ''), v.residence_country);
  v.stay_from         := coalesce(p_from, v.stay_from);
  v.stay_to           := coalesce(p_to, v.stay_to);

  if char_length(v.first_name) > 100 or char_length(v.last_name) > 100
     or char_length(coalesce(v.residence_city, '')) > 120 or char_length(coalesce(v_doc, '')) > 40
     or char_length(coalesce(v.residence_street, '')) > 150 then
    return json_build_object('ok', false, 'error', 'too_long');
  end if;
  if v.citizenship !~ '^[A-Z]{2}$' or coalesce(v.residence_country, 'CZ') !~ '^[A-Z]{2}$' then
    return json_build_object('ok', false, 'error', 'citizenship_invalid');
  end if;
  if v.birth_date is null then
    return json_build_object('ok', false, 'error', 'birth_required');
  end if;
  -- stejná mez jako v _vr_persons_insert (20261013_vr_persons_birth_limit.sql)
  if v.birth_date > current_date or v.birth_date < (current_date - interval '110 years')::date then
    return json_build_object('ok', false, 'error', 'birth_invalid');
  end if;
  if v.stay_from > v.stay_to then
    return json_build_object('ok', false, 'error', 'dates_invalid');
  end if;
  if v.stay_from < v_bk.arrival - 1 or v.stay_to > v_bk.departure + 1 then
    return json_build_object('ok', false, 'error', 'out_of_window');
  end if;

  -- doklad: stejná pravidla jako při zápisu; jiné občanství = číslo dokladu znovu
  if v_doc is not null and v_doc !~ '^[A-Za-z0-9-]+$' then
    return json_build_object('ok', false, 'error', 'doc_invalid');
  end if;
  if v_dtype is not null and v_dtype not in ('ID', 'P', 'O') then
    return json_build_object('ok', false, 'error', 'doc_type_invalid');
  end if;
  if v_doc is not null then
    v.doc_number := v_doc;
    v.doc_type   := v_dtype;
  elsif v.citizenship <> v_oldcit and v.doc_number is not null then
    return json_build_object('ok', false, 'error', 'doc_required');
  end if;
  if v.doc_number is null
     and (v.citizenship <> 'CZ' or v.birth_date <= (v.stay_from - interval '18 years')::date) then
    return json_build_object('ok', false, 'error', 'doc_required');
  end if;

  update public.vr_persons set
    first_name = v.first_name, last_name = v.last_name, birth_date = v.birth_date,
    citizenship = v.citizenship, doc_number = v.doc_number, doc_type = v.doc_type,
    residence_street = v.residence_street, residence_city = v.residence_city,
    residence_country = v.residence_country, stay_from = v.stay_from, stay_to = v.stay_to
  where id = v.id;

  return json_build_object('ok', true, 'id', v.id);
end
$function$;

revoke all on function public.vr_persons_update(text, uuid, text, text, date, text, text, text, text, text, text, date, date) from public;
grant execute on function public.vr_persons_update(text, uuid, text, text, date, text, text, text, text, text, text, date, date) to anon, authenticated, service_role;

create or replace function public.vr_persons_list(p_token text)
returns json
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_bk   uuid;
  v_exp  int;
  v_rows json;
begin
  if btrim(coalesce(p_token, '')) = '' then
    return json_build_object('ok', false, 'error', 'token_required');
  end if;
  select booking_id into v_bk from public._vr_token_booking(p_token);
  if v_bk is null then
    return json_build_object('ok', false, 'error', 'token_invalid');
  end if;

  select nullif(coalesce(b.adults, 0) + coalesce(cardinality(b.children), 0), 0) into v_exp
  from public.vr_bookings b where b.id = v_bk;

  -- číslo dokladu, datum narození ani adresa se NEVRACÍ; created_at jen k řazení
  select coalesce(json_agg(
    json_build_object(
      'id', id, 'first_name', first_name, 'last_name', last_name,
      'citizenship', citizenship, 'stay_from', stay_from, 'stay_to', stay_to,
      'doc_filled', (doc_number is not null),
      'reported', (ubyport_report_id is not null))
    order by created_at
  ), '[]'::json) into v_rows
  from public.vr_persons
  where booking_id = v_bk;

  return json_build_object('ok', true, 'persons', v_rows, 'expected', v_exp);
end
$function$;

create or replace function public.vr_tv_event(p_typ text, p_sekce text, p_jazyk text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_cnt int;
begin
  if p_jazyk is null or p_jazyk not in ('cs', 'de', 'en', 'pl') then
    return;
  end if;
  if not coalesce(
       (p_typ = 'sekce'       and p_sekce in ('home', 'registrace', 'dum', 'sauna', 'bazen', 'skibus', 'vylety', 'pocasi', 'okoli', 'mobil'))
    or (p_typ = 'vylet'       and p_sekce in ('home', 'vylety', 'pocasi'))
    or (p_typ = 'qr_zobrazen' and p_sekce in ('mobil', 'vylet', 'skibus', 'registrace'))
    or (p_typ = 'qr_nacten'   and p_sekce in ('vylety', 'info', 'vylet')), false) then
    return;
  end if;

  select count(*) into v_cnt from public.vr_tv_events where at > now() - interval '1 hour';
  if v_cnt >= 300 then
    return;
  end if;

  insert into public.vr_tv_events(typ, sekce, jazyk) values (p_typ, p_sekce, p_jazyk);
end
$function$;
