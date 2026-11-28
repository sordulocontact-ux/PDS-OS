-- Master, the Brief of a collective: the artistic direction said once for
-- every title, and a title's own when it departs from it (Ibé's feedback
-- « PDS MIC 3 », subject 04: « les choix communs au projet sont saisis une
-- fois, puis seules les exceptions sont traitées par titre », a rule for
-- every module; docs/ARCHITECTURE.md § 8 septies).
--
-- The Brief stays one per project (master_briefs): its engineers, rates,
-- revisions, deliverables and dates go with the one package sent for all
-- the titles. Only the artistic direction (direction, references,
-- constraints) may differ by title: a collective has one guest per title,
-- each with their own sound. A row here is a title's exception; a field
-- left empty follows the Brief's; no row, or every field empty, the title
-- follows the Brief entirely.
--
-- Written by set_master_brief_title only, by the project's owner
-- (is_project_owner), like the Brief. Read: whoever sees the project. A
-- change makes the recorded Brief « Modifications à enregistrer »
-- (content_changed_at). The title unlinked from the project, or the
-- project deleted, takes its row (cascade, like master_title_starts).

create table public.master_brief_titles (
  organization_id uuid not null,
  project_id uuid not null,
  master_id uuid not null,
  direction text,
  references_text text,
  constraints_text text,
  updated_by uuid references public.people (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (project_id, master_id),
  constraint master_brief_titles_project_same_org
    foreign key (project_id, organization_id) references public.projects (id, organization_id)
    on delete cascade,
  constraint master_brief_titles_title_in_project
    foreign key (project_id, master_id) references public.project_masters (project_id, master_id)
    on delete cascade,
  constraint master_brief_titles_texts_check
    check ((references_text is null or (btrim(references_text) <> '' and char_length(references_text) <= 2000))
           and (direction is null or (btrim(direction) <> '' and char_length(direction) <= 2000))
           and (constraints_text is null or (btrim(constraints_text) <> '' and char_length(constraints_text) <= 2000))),
  -- An exception says something: an empty one is deleted instead.
  constraint master_brief_titles_not_empty
    check (direction is not null or references_text is not null or constraints_text is not null)
);

alter table public.master_brief_titles enable row level security;
alter table public.master_brief_titles force row level security;
revoke all on table public.master_brief_titles from anon, authenticated;
grant select on table public.master_brief_titles to authenticated;

create policy master_brief_titles_select_visible on public.master_brief_titles
  for select to authenticated
  using (public.can_see_project(project_id));

-- A title's artistic direction, as a whole (null: follows the Brief's).
-- Every field empty: the exception is gone, the title follows the Brief.
create or replace function public.set_master_brief_title(
  p_project_id uuid,
  p_master_id uuid,
  p_direction text,
  p_references text,
  p_constraints text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_direction text := nullif(btrim(coalesce(p_direction, '')), '');
  v_references text := nullif(btrim(coalesce(p_references, '')), '');
  v_constraints text := nullif(btrim(coalesce(p_constraints, '')), '');
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if not exists (select 1 from public.project_masters
                  where project_id = p_project_id and master_id = p_master_id) then
    raise exception 'title_not_in_project';
  end if;
  if char_length(coalesce(v_direction, '')) > 2000
     or char_length(coalesce(v_references, '')) > 2000
     or char_length(coalesce(v_constraints, '')) > 2000 then
    raise exception 'invalid_input' using errcode = '23514';
  end if;

  if v_direction is null and v_references is null and v_constraints is null then
    delete from public.master_brief_titles
     where project_id = p_project_id and master_id = p_master_id;
  else
    insert into public.master_brief_titles
      (organization_id, project_id, master_id, direction, references_text,
       constraints_text, updated_by)
    select p.organization_id, p_project_id, p_master_id, v_direction, v_references,
           v_constraints, public.auth_person_id()
      from public.projects p where p.id = p_project_id
    on conflict (project_id, master_id) do update
      set direction = excluded.direction,
          references_text = excluded.references_text,
          constraints_text = excluded.constraints_text,
          updated_by = excluded.updated_by,
          updated_at = now();
  end if;

  -- What the engineers receive changed: the recorded Brief is to record
  -- again (master_briefs_track_changes leaves an explicit value alone).
  update public.master_briefs
     set content_changed_at = now()
   where project_id = p_project_id;
end;
$$;
revoke execute on function public.set_master_brief_title(uuid, uuid, text, text, text) from public, anon;
grant execute on function public.set_master_brief_title(uuid, uuid, text, text, text) to authenticated;

-- Live pages of the project (zz_project_live on the new table).
select public.attach_project_live();
