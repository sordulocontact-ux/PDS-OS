-- « Après le call, le deal ne passe pas en négociation » (Ibé, démo du 30/11/2026). Since
-- 20261121150101 a deal's call saved (its transcript) moves the deal to « Négociation », but only
-- from « Call prévu »: a deal still « À contacter » whose call was made another way (a call
-- created from Calls with the deal, a recording dropped before any « Caler le call ») stayed
-- there. Now from « À contacter » or « Call prévu », never backwards (a deal further on keeps its
-- stage). Journalled as a stage event by whoever saved the call, the call named.

create or replace function public.transcripts_start_negotiation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.deals%rowtype;
  v_from text;
begin
  select d.* into v
    from public.calls c
    join public.deals d on d.id = c.deal_id
   where c.id = new.call_id
     and d.stage in ('to_contact', 'call_planned')
   for update of d;
  if not found then
    return new;
  end if;
  v_from := v.stage;
  update public.deals
     set stage = 'negotiation', stage_changed_by = public.auth_person_id(),
         stage_changed_at = now()
   where id = v.id
  returning * into v;
  perform public.log_deal_event(v, 'stage', v_from, 'negotiation', null,
    jsonb_build_object('call', new.call_id));
  return new;
end;
$$;
revoke execute on function public.transcripts_start_negotiation() from public, anon, authenticated;

-- The deals already in that case: a call of theirs saved, still « À contacter ».
do $$
declare
  r record;
  v public.deals%rowtype;
begin
  for r in
    select d.id,
           (select t.call_id from public.transcripts t
              join public.calls c on c.id = t.call_id
             where c.deal_id = d.id order by t.created_at limit 1) as call_id
      from public.deals d
     where d.stage = 'to_contact'
       and exists (select 1 from public.transcripts t
                     join public.calls c on c.id = t.call_id where c.deal_id = d.id)
  loop
    update public.deals set stage = 'negotiation', stage_changed_at = now()
     where id = r.id returning * into v;
    perform public.log_deal_event(v, 'stage', 'to_contact', 'negotiation', null,
      jsonb_build_object('call', r.call_id));
  end loop;
end;
$$;
