-- Marketing par action (proto marketing-action.html, Sacha 03/12/2026).
--
-- An action of the Brief de sortie is either a content to produce (a row of
-- strategy_deliverables: clip, capsule, pochette) or an action without
-- content (a lever of the dispositif with no deliverable: pitch aux
-- playlists, relations presse, influence). Both are now dated in J-n of
-- THEIR release (« Pour »): the release a collective's action is for (null:
-- the project's own release), and the offset in days from its date. The
-- date itself is never stored: it is read from the release, so that a
-- release moved moves its actions.
--
-- And a content activation can no longer be launched nor declared done
-- before its content is delivered (audit du 03/12/2026, B7: « Visuels
-- réseaux verticaux » was declared done with no visual produced).

alter table public.strategy_deliverables
  add column release_id uuid,
  add column release_offset_days integer,
  add constraint strategy_deliverables_offset_check
    check (release_offset_days between -365 and 365),
  -- The release of the same project (releases_id_project_key).
  add constraint strategy_deliverables_release_fkey
    foreign key (release_id, project_id)
    references public.releases (id, project_id)
    on delete set null (release_id);

alter table public.levers
  add column release_id uuid,
  add column release_offset_days integer,
  add constraint levers_offset_check
    check (release_offset_days between -365 and 365),
  add constraint levers_release_fkey
    foreign key (release_id, project_id)
    references public.releases (id, project_id)
    on delete set null (release_id);

create index strategy_deliverables_release_idx
  on public.strategy_deliverables (release_id) where release_id is not null;
create index levers_release_idx
  on public.levers (release_id) where release_id is not null;

-- Written by the owner while the strategy is open (existing policies
-- strategy_deliverables_*_editable, levers_*_editable). A lever written as
-- an action « sans contenu » says so at once (no_deliverables).
grant insert (release_id, release_offset_days),
      update (release_id, release_offset_days)
  on public.strategy_deliverables to authenticated;
grant insert (release_id, release_offset_days, no_deliverables),
      update (release_id, release_offset_days)
  on public.levers to authenticated;

-- B7: a content activation goes live (« En cours », « Réalisée déclarée »)
-- only once its content is delivered: its own deliverable
-- (marketing_activations.deliverable_id), or every deliverable it depends
-- on (activation_dependencies, at least one). Checked on the change of
-- status only: what was declared before stays as it was.
create function public.marketing_activation_content_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.kind <> 'content'
     or new.status not in ('in_progress', 'done_declared')
     or new.status is not distinct from old.status then
    return new;
  end if;
  if new.deliverable_id is not null then
    if exists (select 1 from public.deliverable_deliveries d
               where d.deliverable_id = new.deliverable_id
                 and d.delivered_at is not null) then
      return new;
    end if;
  elsif exists (select 1 from public.activation_dependencies x
                where x.activation_id = new.id and x.kind = 'deliverable')
    and not exists (
      select 1 from public.activation_dependencies x
      where x.activation_id = new.id and x.kind = 'deliverable'
        and not exists (select 1 from public.deliverable_deliveries d
                        where d.deliverable_id = x.deliverable_id
                          and d.delivered_at is not null)) then
    return new;
  end if;
  raise exception 'activation_not_done:no_content' using errcode = '23514';
end;
$$;

revoke all on function public.marketing_activation_content_gate()
  from public, anon, authenticated;

create trigger c_content_gate
  before update of status on public.marketing_activations
  for each row execute function public.marketing_activation_content_gate();
