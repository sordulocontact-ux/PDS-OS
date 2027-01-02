-- One name for a title still to be named (test PDS MIC du 01/01/2027, D2):
-- « Titre d'Aya Nour (à nommer) » everywhere, never « Titre 1 » on a deal
-- nor « Sans titre · Aya Nour · <project> » in the Catalogue, the Master or
-- the engineer's folder. No data rewritten.

create or replace function public.read_deal_context(p_deal_ids uuid[])
 returns table(deal_id uuid, project_title text, project_visible boolean, project_owner_id uuid, title_id uuid, title_label text, title_position integer, participation_status text, contract_status text)
 language sql
 stable security definer
 set search_path to ''
as $function$
  select d.id, p.title, coalesce(public.can_see_project(p.id), false), p.owner_person_id,
         t.id, public.project_title_label(t.id), t.position,
         tp.status, c.status
    from public.deals d
    left join public.projects p on p.id = d.project_id
    left join public.title_participations tp on tp.id = d.participation_id
    left join public.project_titles t on t.id = tp.title_id
    left join public.contracts c on c.id = tp.contract_id
   where d.id = any (p_deal_ids)
     and public.can_read_deal(d.organization_id, d.assignee_person_id, d.project_id);
$function$;

-- The provisional name a title gives its master: the project's own label.
create or replace function public.provisional_title_name(p_title_id uuid)
 returns text
 language sql
 stable security definer
 set search_path to ''
as $function$
  select left(public.project_title_label(p_title_id), 200);
$function$;

-- Naming a provisional title makes it final, except when PDS OS itself
-- renames it after its guests (sync_provisional_title_name).
create or replace function public.masters_provisional_named()
 returns trigger
 language plpgsql
 set search_path to ''
as $function$
begin
  if old.title_is_provisional and new.title is distinct from old.title
     and coalesce(current_setting('pds.provisional_sync', true), '') <> 'on' then
    new.title_is_provisional := false;
  end if;
  return new;
end;
$function$;

-- A guest who joins, leaves or moves: the provisional name follows.
create or replace function public.sync_provisional_title_name()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_ids uuid[];
begin
  v_ids := case tg_op
             when 'INSERT' then array[new.title_id]
             when 'DELETE' then array[old.title_id]
             else array[new.title_id, old.title_id]
           end;
  perform set_config('pds.provisional_sync', 'on', true);
  update public.masters m
     set title = public.provisional_title_name(t.id)
    from public.project_titles t
   where t.id = any (v_ids)
     and t.master_id = m.id
     and m.title_is_provisional
     and m.title is distinct from public.provisional_title_name(t.id);
  perform set_config('pds.provisional_sync', '', true);
  return null;
end;
$function$;
revoke execute on function public.sync_provisional_title_name() from public, anon, authenticated;

drop trigger if exists zz_provisional_name on public.title_participations;
create trigger zz_provisional_name
  after insert or delete or update of status, title_id, artist_id
  on public.title_participations
  for each row execute function public.sync_provisional_title_name();
