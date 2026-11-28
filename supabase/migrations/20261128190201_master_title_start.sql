-- Master: a title's point of departure, and the master final received
-- (Ibé's feedback « PDS MIC 3 », subjects 03 and 12, 15/11/2026;
-- docs/ARCHITECTURE.md § 8 septies).
--
-- PDS does not always mix and master a title: it may receive the mix, or
-- the master final, made elsewhere. A received master final was invisible
-- on the Source page, which then asked for a maquette, so the team filed
-- every master as « Mise à plat » to move on: the product forced a wrong
-- state. Now a title's point of departure is one of three:
--   * demo  : « On part d'une maquette » (Source → Brief → Mixage → Mastering);
--   * mix   : « Le mix est déjà prêt » (declare_mix_final, then Mastering);
--   * final : « Le master final est déjà prêt » (Source, Brief, Mixage and
--             Mastering done elsewhere; « Contrôler le master final reçu »).
-- It is read from the title's audio when there is some (the code, never
-- stored); `start` keeps the answer to the question asked once when the
-- title has no audio yet (it only says what to import).
--
-- One row per (project, title), written by SQL functions only, by the
-- project's owner (is_project_owner):
--   * set_master_title_start: the answer to « D'où part ce titre ? »;
--   * check_received_master: « Valider le master final » once the received
--     file is checked (player, format, weight, duration, import date);
--   * reopen_received_master: « Rouvrir le mixage » / « Rouvrir le
--     mastering » when a correction is needed (a reason always said), or
--     back to the received master while nothing was started since.
-- Read: whoever sees the project. The title unlinked from the project, or
-- the project deleted, takes its row (cascade, like master_flow_sources:
-- delete_project_row leaves the master tables to their keys).

create table public.master_title_starts (
  organization_id uuid not null,
  project_id uuid not null,
  master_id uuid not null,
  start text check (start in ('demo', 'mix', 'final')),
  checked_file_id uuid references public.master_files (id) on delete set null,
  checked_at timestamptz,
  checked_by uuid references public.people (id),
  reopened text check (reopened in ('mix', 'mastering')),
  reopen_reason text check (char_length(reopen_reason) <= 2000),
  reopened_at timestamptz,
  reopened_by uuid references public.people (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (project_id, master_id),
  constraint master_title_starts_project_same_org
    foreign key (project_id, organization_id) references public.projects (id, organization_id)
    on delete cascade,
  constraint master_title_starts_title_in_project
    foreign key (project_id, master_id) references public.project_masters (project_id, master_id)
    on delete cascade,
  constraint master_title_starts_reopen_said
    check (reopened is null or reopen_reason is not null)
);

create index master_title_starts_file_idx on public.master_title_starts (checked_file_id);

alter table public.master_title_starts enable row level security;
alter table public.master_title_starts force row level security;
revoke all on table public.master_title_starts from anon, authenticated;
grant select on table public.master_title_starts to authenticated;

create policy master_title_starts_select_visible on public.master_title_starts
  for select to authenticated
  using (public.can_see_project(project_id));

-- Live pages: posed by name (attach_project_live() also puts the trigger
-- back on tables left without it on purpose, see 20261127180101).
create trigger zz_project_live after insert or update or delete on public.master_title_starts
  for each row execute function public.project_live_tick('project');

-- The row of a title of the project, created when first written.
create or replace function public.master_title_start_row(p_project_id uuid, p_master_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_project_owner(p_project_id) then
    raise exception 'not_the_project_owner' using errcode = '42501';
  end if;
  if not exists (select 1 from public.project_masters
                  where project_id = p_project_id and master_id = p_master_id) then
    raise exception 'title_not_in_project';
  end if;
  insert into public.master_title_starts (organization_id, project_id, master_id)
  select p.organization_id, p_project_id, p_master_id
    from public.projects p where p.id = p_project_id
  on conflict (project_id, master_id) do nothing;
end;
$$;
revoke execute on function public.master_title_start_row(uuid, uuid) from public, anon, authenticated;

-- « D'où part ce titre ? » (null: forget the answer).
create or replace function public.set_master_title_start(
  p_project_id uuid,
  p_master_id uuid,
  p_start text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_start is not null and p_start not in ('demo', 'mix', 'final') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  perform public.master_title_start_row(p_project_id, p_master_id);
  update public.master_title_starts
     set start = p_start, updated_at = now()
   where project_id = p_project_id and master_id = p_master_id;
end;
$$;
revoke execute on function public.set_master_title_start(uuid, uuid, text) from public, anon;
grant execute on function public.set_master_title_start(uuid, uuid, text) to authenticated;

-- « Valider le master final »: the received file, a master final of this
-- title, checked by the owner. Clears a reopening (the received master is
-- the title's master final again).
create or replace function public.check_received_master(
  p_project_id uuid,
  p_master_id uuid,
  p_file_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.master_title_start_row(p_project_id, p_master_id);
  if not exists (select 1 from public.master_files f
                  where f.id = p_file_id and f.master_id = p_master_id
                    and f.category = 'audio' and f.audio_state = 'final_master') then
    raise exception 'not_a_master_final';
  end if;
  update public.master_title_starts
     set checked_file_id = p_file_id, checked_at = now(),
         checked_by = public.auth_person_id(),
         reopened = null, reopen_reason = null, reopened_at = null, reopened_by = null,
         updated_at = now()
   where project_id = p_project_id and master_id = p_master_id;
end;
$$;
revoke execute on function public.check_received_master(uuid, uuid, uuid) from public, anon;
grant execute on function public.check_received_master(uuid, uuid, uuid) to authenticated;

-- « Rouvrir le mixage » / « Rouvrir le mastering » (p_stage), with its
-- reason; the received master stays at the Catalogue, the title goes back
-- into the workflow (a maquette to confirm, or a mix to use as Mix final).
-- p_stage null: back to the received master, while the workflow has
-- nothing for the title (no source confirmed, no version).
create or replace function public.reopen_received_master(
  p_project_id uuid,
  p_master_id uuid,
  p_stage text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
begin
  if p_stage is not null and p_stage not in ('mix', 'mastering') then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  perform public.master_title_start_row(p_project_id, p_master_id);
  if p_stage is null then
    if exists (select 1 from public.master_flow_sources s
                where s.project_id = p_project_id and s.master_id = p_master_id)
       or exists (select 1 from public.master_mix_versions v
                   where v.project_id = p_project_id and v.master_id = p_master_id) then
      raise exception 'workflow_started';
    end if;
    update public.master_title_starts
       set reopened = null, reopen_reason = null, reopened_at = null, reopened_by = null,
           updated_at = now()
     where project_id = p_project_id and master_id = p_master_id;
    return;
  end if;
  if not exists (select 1 from public.master_files f
                  where f.master_id = p_master_id and f.category = 'audio'
                    and f.audio_state = 'final_master') then
    raise exception 'not_a_master_final';
  end if;
  if v_reason is null then
    raise exception 'reason_required' using errcode = '23514';
  end if;
  if char_length(v_reason) > 2000 then
    raise exception 'invalid_input' using errcode = '23514';
  end if;
  update public.master_title_starts
     set reopened = p_stage, reopen_reason = v_reason, reopened_at = now(),
         reopened_by = public.auth_person_id(),
         checked_file_id = null, checked_at = null, checked_by = null,
         updated_at = now()
   where project_id = p_project_id and master_id = p_master_id;
end;
$$;
revoke execute on function public.reopen_received_master(uuid, uuid, text, text) from public, anon;
grant execute on function public.reopen_received_master(uuid, uuid, text, text) to authenticated;

-- A checked master final is used by the workflow: never deleted from the
-- Catalogue while it is (master_files_delete_catalog reads this).
create or replace function public.master_file_in_use(p_file_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.master_mix_versions v where v.file_id = p_file_id)
      or exists (select 1 from public.master_flow_sources s where s.file_id = p_file_id)
      or exists (select 1 from public.master_title_starts t where t.checked_file_id = p_file_id);
$$;

-- Masters finals already received before today (no source, no version):
-- the projects saw them as done (« Chaque titre avait déjà son master
-- final »); they are taken as checked, so no finished project suddenly asks
-- for « Contrôler le master final reçu ». By nobody (checked_by null).
insert into public.master_title_starts
  (organization_id, project_id, master_id, start, checked_file_id, checked_at)
select pm.organization_id, pm.project_id, pm.master_id, 'final', f.id, now()
  from public.project_masters pm
  join lateral (
    select x.id from public.master_files x
     where x.master_id = pm.master_id and x.category = 'audio'
       and x.audio_state = 'final_master'
     order by x.created_at desc
     limit 1) f on true
 where not exists (select 1 from public.master_flow_sources s
                    where s.project_id = pm.project_id and s.master_id = pm.master_id)
   and not exists (select 1 from public.master_mix_versions v
                    where v.project_id = pm.project_id and v.master_id = pm.master_id)
on conflict (project_id, master_id) do nothing;
