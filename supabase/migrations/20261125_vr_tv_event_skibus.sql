-- Průvodce na TV dostal sekci „Skibus“ (tv/tv.js, 25. 11. 2026). Anonymní počítání
-- (viz 20261011_vr_tv_events.sql) zná jen vyjmenované sekce — bez téhle změny by se
-- návštěvy sekce Skibus a zobrazení jejích QR kódů tiše zahazovaly. Nic jiného se nemění.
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
       (p_typ = 'sekce'       and p_sekce in ('home', 'dum', 'sauna', 'bazen', 'skibus', 'vylety', 'pocasi', 'okoli', 'mobil'))
    or (p_typ = 'vylet'       and p_sekce in ('home', 'vylety', 'pocasi'))
    or (p_typ = 'qr_zobrazen' and p_sekce in ('mobil', 'vylet', 'skibus'))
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
