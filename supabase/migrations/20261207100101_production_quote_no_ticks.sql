-- Devis d'un clip : plus de cases à cocher (Sacha, 07/12/2026, proto du parcours
-- Marketing validé). Ibé (14/10) demandait que le chargé de production recueille le
-- devis, vérifie sa cohérence avec le budget et les délais, puis le soumette au DG ;
-- jamais une case par ligne. « Envoyer à … » soumet donc le devis tel quel : les
-- points cochés ne sont plus exigés (un ancien appel qui en envoie reste accepté et
-- gardé), l'auteur et la date de la vérification restent enregistrés.
create or replace function public.submit_production_quote(p_quote_id uuid, p_checks jsonb, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.production_quotes%rowtype;
  s public.production_sheets%rowtype;
begin
  select * into q from public.production_quotes where id = p_quote_id for update;
  if not found or not public.can_see_project(q.project_id) then
    raise exception 'quote_not_found';
  end if;
  if not public.production_can_organize(q.project_id) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if q.status <> 'deposited' then
    raise exception 'quote_not_deposited';
  end if;
  select * into s from public.production_sheets where id = q.sheet_id;
  if s.quote_validator_person_id is null then
    raise exception 'quote_validator_required';
  end if;
  update public.production_quotes
     set status = 'submitted',
         checks = case when jsonb_typeof(p_checks) = 'object' then p_checks else '{}'::jsonb end,
         check_note = nullif(btrim(coalesce(p_note, '')), ''),
         submitted_by = public.auth_person_id(), submitted_at = now()
   where id = q.id;
  perform public.production_log(q.organization_id, q.project_id, q.sheet_id, 'quote', q.id,
    'submitted', null, jsonb_build_object('label', q.label));
  if s.quote_validator_person_id is distinct from public.auth_person_id() then
    insert into public.notifications
      (organization_id, recipient_person_id, actor_person_id, kind, project_id, subject_id)
    values (q.organization_id, s.quote_validator_person_id, public.auth_person_id(),
            'production_quote_submitted', q.project_id, s.deliverable_id);
  end if;
end;
$$;
revoke execute on function public.submit_production_quote(uuid, jsonb, text) from public, anon;
grant execute on function public.submit_production_quote(uuid, jsonb, text) to authenticated;
