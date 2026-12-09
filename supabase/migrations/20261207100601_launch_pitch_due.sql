-- Playlists (20261207100501), joué le 07/12/2026 : une campagne de playlists créée sans
-- date valable (son jour du Brief déjà passé, ou hors de la campagne) n'avait pas
-- d'échéance, et « Lancer la campagne » était refusé (`activation_not_ready:due`) sans
-- geste pour la fixer sur cet écran : une impasse. Le lancement pose donc l'échéance
-- quand elle manque, au jour que le code lui donne (le jour de la sortie, sinon
-- aujourd'hui) ; les bornes de l'échéance restent celles du trigger.
drop function public.launch_pitch(uuid);
create function public.launch_pitch(p_activation_id uuid, p_due_on date default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.marketing_activations%rowtype := public.pitch_activation_for_write(p_activation_id);
begin
  if v.status not in ('to_prepare', 'blocked') then raise exception 'invalid_transition'; end if;
  if not exists (select 1 from public.activation_messages m
                  where m.activation_id = v.id and m.target_id is null and m.kind = 'pitch'
                    and m.status <> 'cancelled' and btrim(m.body) <> '') then
    raise exception 'pitch_required' using errcode = '23514';
  end if;
  if not exists (select 1 from public.activation_pitch_platforms p where p.activation_id = v.id)
     and not exists (select 1 from public.activation_targets t
                      where t.activation_id = v.id and t.outcome is null) then
    raise exception 'pitch_destination_required' using errcode = '23514';
  end if;
  update public.marketing_activations
     set status = 'in_progress', status_reason = null,
         due_on = coalesce(due_on, p_due_on)
   where id = v.id;
end;
$$;
revoke execute on function public.launch_pitch(uuid, date) from public, anon;
grant execute on function public.launch_pitch(uuid, date) to authenticated;
