-- What the Cadrage decided is the project's (audit Marketing du 03/12/2026,
-- bug B2: the Stratégie said « Enveloppe Non définie · Brief de cadrage ›
-- Budget » and « Aucune date de sortie connue » while the validated Brief de
-- cadrage said 15 000 € and 3 mars 2027). One source of truth: the project's
-- row. projects.due_date is the release date « entered at the Lancement and
-- validated with the Brief de cadrage » (lib/projects/dates.ts), and
-- projects.budget_cents the envelope; every module reads them (Stratégie,
-- Sortie, Distribution, Budget). The Cadrage asks both (target_date,
-- budget_envelope, pre-filled from the project when it knew them) but never
-- wrote them back: when the direction left them empty at the creation (« Le
-- Cadrage le demandera »), they were lost. Its validation now writes what it
-- confirmed: the date, and the envelope (said or estimated; never « à
-- définir plus tard » nor « aucune »). The budget's history keeps why.

-- Writes the Cadrage's date and envelope on the project (internal).
create function public.framing_apply_project_facts(p_project_id uuid, p_only_empty boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_date jsonb;
  v_money jsonb;
  v_status_date text;
  v_status_money text;
  v_due date;
  v_cents bigint;
begin
  select v.value, v.status into v_date, v_status_date from public.field_values v
   where v.project_id = p_project_id and v.deliverable = 'brief' and v.field_key = 'target_date'
   order by v.created_at desc limit 1;
  select v.value, v.status into v_money, v_status_money from public.field_values v
   where v.project_id = p_project_id and v.deliverable = 'brief' and v.field_key = 'budget_envelope'
   order by v.created_at desc limit 1;

  if v_status_date = 'confirmed' and jsonb_typeof(v_date) = 'string'
     and (v_date #>> '{}') ~ '^\d{4}-\d{2}-\d{2}$' then
    v_due := (v_date #>> '{}')::date;
  end if;
  if v_status_money = 'confirmed' then
    if jsonb_typeof(v_money) = 'number' then
      v_cents := (v_money #>> '{}')::numeric::bigint;
    elsif jsonb_typeof(v_money) = 'object' and jsonb_typeof(v_money -> 'cents') = 'number' then
      v_cents := (v_money ->> 'cents')::numeric::bigint;
    end if;
    if v_cents is not null and v_cents < 0 then
      v_cents := null;
    end if;
  end if;

  if v_due is not null then
    update public.projects set due_date = v_due
     where id = p_project_id and due_date is distinct from v_due
       and (not p_only_empty or due_date is null);
  end if;
  if v_cents is not null then
    perform set_config('pds.revision_reason', 'Brief de cadrage validé', true);
    update public.projects set budget_cents = v_cents
     where id = p_project_id and budget_cents is distinct from v_cents
       and (not p_only_empty or budget_cents is null);
    perform set_config('pds.revision_reason', '', true);
  end if;
end;
$$;

revoke all on function public.framing_apply_project_facts(uuid, boolean) from public, anon, authenticated;

create function public.framing_validated_project_facts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.state = 'validated' and old.state is distinct from 'validated' and exists (
       select 1 from public.stage_definitions d
        where d.id = new.stage_definition_id and d.key = 'framing') then
    perform public.framing_apply_project_facts(new.project_id, false);
  end if;
  return null;
end;
$$;

revoke all on function public.framing_validated_project_facts() from public, anon, authenticated;

create trigger z_framing_project_facts after update of state on public.project_stages
  for each row execute function public.framing_validated_project_facts();

-- The Cadrages already validated: only what the project still leaves empty.
do $$
declare
  r record;
begin
  for r in
    select s.project_id
      from public.project_stages s
      join public.stage_definitions d on d.id = s.stage_definition_id
     where d.key = 'framing' and s.state = 'validated'
  loop
    perform public.framing_apply_project_facts(r.project_id, true);
  end loop;
end;
$$;
