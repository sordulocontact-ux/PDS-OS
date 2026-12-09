-- Master, Brief: the creative direction writes the artistic direction in
-- the Brief's cards (audit Master et Distribution du 04/12/2026, lot 4,
-- intention « Dans les cartes », decided by Sacha on 05/12/2026).
--
-- Before: she answered in one text, PO read it (answer_master_question_read)
-- and the owner put it into the Brief (apply_master_question): three
-- gestures and a model nobody asked for. Now the person asked the direction
-- writes Direction, Références and Contraintes herself, straight into the
-- Brief, while it is not recorded; the owner keeps the hand, since nothing
-- leaves for the engineer before she records the Brief and sends the
-- package. The question is answered and applied at once (its history
-- stays: who, when, the words). The former functions stay for the
-- questions already answered that way.

create or replace function public.answer_master_direction(
  p_question_id uuid,
  p_direction text,
  p_references text,
  p_constraints text
)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_row public.master_brief_questions%rowtype;
  v_recorded timestamptz;
  v_direction text := nullif(btrim(coalesce(p_direction, '')), '');
  v_references text := nullif(btrim(coalesce(p_references, '')), '');
  v_constraints text := nullif(btrim(coalesce(p_constraints, '')), '');
begin
  select * into v_row from public.master_brief_questions
   where id = p_question_id for update;
  -- Only the person asked, only the direction.
  if not found
     or v_row.asked_to is distinct from public.auth_person_id()
     or v_row.dimension <> 'direction' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if v_row.answered_at is not null then
    raise exception 'already_answered';
  end if;
  if v_direction is null and v_references is null and v_constraints is null then
    raise exception 'empty_answer';
  end if;
  if char_length(coalesce(v_direction, '')) > 2000
     or char_length(coalesce(v_references, '')) > 2000
     or char_length(coalesce(v_constraints, '')) > 2000 then
    raise exception 'too_long';
  end if;
  insert into public.master_briefs (organization_id, project_id)
  values (v_row.organization_id, v_row.project_id)
  on conflict (project_id) do nothing;
  select recorded_at into v_recorded from public.master_briefs
   where project_id = v_row.project_id for update;
  -- Recorded: the owner decided without her; the cards are hers no more.
  if v_recorded is not null then
    raise exception 'brief_recorded';
  end if;
  update public.master_briefs
     set direction = v_direction,
         references_text = v_references,
         constraints_text = v_constraints
   where project_id = v_row.project_id;
  update public.master_brief_questions
     set answer_text = concat_ws(E'\n\n', v_direction, v_references, v_constraints),
         answered_at = now(),
         applied_at = now()
   where id = p_question_id;
  update public.tasks set status = 'done', done_at = now()
   where master_question_id = p_question_id and status = 'todo';
end;
$$;

revoke execute on function public.answer_master_direction(uuid, text, text, text) from public, anon;
grant execute on function public.answer_master_direction(uuid, text, text, text) to authenticated;
