-- A guest whose deal is agreed is confirmed on the project, and credited in
-- featuring (Ibé, 18/11/2026: PDS main, the guests featuring). Before, the
-- participation stayed « proposée » until someone changed it by hand: a guest
-- with a signed contract was missing from the credits and from the delivery
-- dossier (test PDS Mic, 02/01/2027).

create or replace function public.deal_confirms_guest()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_title_id uuid;
  v_from text;
begin
  select tp.title_id, tp.status into v_title_id, v_from
    from public.title_participations tp
    join public.project_titles t on t.id = tp.title_id and t.status <> 'abandoned'
   where tp.id = new.participation_id and tp.status in ('proposed', 'invited')
   for update of tp;
  if not found then
    return null;
  end if;
  update public.title_participations
     set status = 'confirmed', decided_by = public.auth_person_id(), decided_at = now()
   where id = new.participation_id;
  perform public.log_project_title_event(v_title_id, 'participation_status',
    public.title_participation_snapshot(new.participation_id)
      || jsonb_build_object('from', v_from, 'to', 'confirmed', 'note', null));
  perform public.credit_title_participations(v_title_id, new.participation_id);
  return null;
end;
$function$;

revoke all on function public.deal_confirms_guest() from public, anon, authenticated;

drop trigger if exists zy_deal_confirms_guest on public.deals;
create trigger zy_deal_confirms_guest
  after update of stage on public.deals
  for each row
  when (new.participation_id is not null
        and new.stage in ('contracting', 'signed')
        and old.stage is distinct from new.stage)
  execute function public.deal_confirms_guest();

-- The guests already agreed.
do $$
declare
  r record;
begin
  for r in
    select tp.id, tp.title_id
      from public.title_participations tp
      join public.deals d on d.participation_id = tp.id and d.stage in ('contracting', 'signed')
      join public.project_titles t on t.id = tp.title_id and t.status <> 'abandoned'
     where tp.status in ('proposed', 'invited')
  loop
    update public.title_participations set status = 'confirmed', decided_at = now() where id = r.id;
    perform public.credit_title_participations(r.title_id, r.id);
  end loop;
end $$;
