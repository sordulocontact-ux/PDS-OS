-- Projet collectif : réparer un invité posé sur un titre « à nommer » à la
-- création (Ibé 17/11/2026 sur « PDSMIC 3 », test dans Chrome du
-- 03/12/2026). Before 20261203141101 the form gave every guest not credited
-- on a master chosen a title without a name of their own, beside the son
-- they sing on: two titles for one song. Nothing let it be fixed: « Ajouter
-- un artiste au titre » only invites a second time, « Rattacher un titre du
-- Catalogue » never offers a master already in the project.
--
--   move_title_participation(participation, title, reason): « Déplacer sur
--   un son ». The participation itself moves (its id never changes: deals,
--   waivers and the Juridique point at it), with its status, role, contact,
--   note and contract. Only from a title still to be named (no working
--   title, no master or a provisional one), onto another title of the same
--   project, not abandoned, where the artist is not yet. Confirmed, the new
--   title's master is credited (credit_title_participations, adding only).
--   The history says it on the new title (« participation_added », with
--   « moved_from »). The title left behind, once no guest is in play on it
--   and it has no master yet (nothing started on it), is abandoned with the
--   reason given (abandon_project_title: nothing is deleted, docs/
--   pds-mic-resume.md « Rien ne se supprime »); one with a provisional
--   master (its work started) stays for its owner to decide.
--   Same rights as every gesture on the titles: lock_project_title (its
--   owner once launched, who creates projects before).
--
-- No table added: delete_project_row unchanged.

create or replace function public.project_title_is_unnamed(p_title_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select t.working_title is null
         and (t.master_id is null
              or coalesce((select m.title_is_provisional from public.masters m
                            where m.id = t.master_id), false))
    from public.project_titles t
   where t.id = p_title_id;
$$;
revoke execute on function public.project_title_is_unnamed(uuid) from public, anon, authenticated;

create or replace function public.move_title_participation(
  p_participation_id uuid,
  p_title_id uuid,
  -- The reason the title left behind is abandoned with, when it is (the
  -- interface's words: « Invité déplacé sur « Lignes de fuite » »).
  p_abandon_reason text default null)
returns table (credited integer, source_abandoned boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_participation public.title_participations%rowtype;
  v_source public.project_titles%rowtype;
  v_target public.project_titles%rowtype;
begin
  select * into v_participation from public.title_participations where id = p_participation_id;
  if not found or not public.can_see_project(v_participation.project_id) then
    raise exception 'participation_not_found' using errcode = 'P0002';
  end if;
  -- Both titles locked after their project (rights, one gesture at a time).
  v_source := public.lock_project_title(v_participation.title_id);
  select * into v_target from public.project_titles where id = p_title_id;
  if not found or v_target.project_id <> v_participation.project_id then
    raise exception 'title_not_found' using errcode = 'P0002';
  end if;
  v_target := public.lock_project_title(p_title_id);
  if v_target.id = v_source.id then
    raise exception 'same_title' using errcode = '22023';
  end if;
  if v_source.status = 'abandoned' or v_target.status = 'abandoned' then
    raise exception 'title_abandoned' using errcode = 'P0001';
  end if;
  if not public.project_title_is_unnamed(v_source.id) then
    raise exception 'source_title_named' using errcode = '23514';
  end if;
  -- The row, locked: one move at a time.
  perform 1 from public.title_participations where id = p_participation_id for update;
  if exists (select 1 from public.title_participations tp
              where tp.title_id = p_title_id and tp.artist_id = v_participation.artist_id) then
    raise exception 'participation_exists' using errcode = '23505';
  end if;

  update public.title_participations set title_id = p_title_id where id = p_participation_id;
  perform public.log_project_title_event(p_title_id, 'participation_added',
    public.title_participation_snapshot(p_participation_id)
      || jsonb_build_object('status', v_participation.status, 'moved_from', v_source.id));

  credited := case when v_participation.status = 'confirmed'
                   then public.credit_title_participations(p_title_id, p_participation_id) else 0 end;
  source_abandoned := false;
  if v_source.master_id is null
     and not exists (select 1 from public.title_participations tp
                      where tp.title_id = v_source.id
                        and tp.status not in ('declined', 'withdrawn')) then
    perform public.abandon_project_title(v_source.id, p_abandon_reason);
    source_abandoned := true;
  end if;
  return next;
end;
$$;
revoke execute on function public.move_title_participation(uuid, uuid, text) from public, anon;
grant execute on function public.move_title_participation(uuid, uuid, text) to authenticated;

comment on function public.move_title_participation(uuid, uuid, text) is
  '« Déplacer sur un son » (03/12/2026): a participation on a title still to be named moves, same id, onto another title of the project; credited there once confirmed; the title left with no guest in play and no master is abandoned with the reason given. Rights of lock_project_title.';
