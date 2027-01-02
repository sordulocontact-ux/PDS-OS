-- The provisional titles named before 20270102110101 take the common label
-- (« Titre d'Aya Nour (à nommer) »), and the task and démarche labels that
-- copy a provisional name follow its renaming. History, transmissions and
-- signed or generated documents keep what they said.

create or replace function public.follow_provisional_title_labels()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_old text := '« ' || old.title || ' »';
  v_new text := '« ' || new.title || ' »';
begin
  update public.legal_plan_items i
     set subject = case when i.subject = old.title then new.title else i.subject end,
         label = replace(i.label, v_old, v_new)
   where i.master_id = new.id
     and (i.subject = old.title or strpos(i.label, v_old) > 0);
  update public.tasks t
     set title = replace(t.title, v_old, v_new)
    from public.legal_plan_items i
   where i.id = t.legal_plan_item_id
     and i.master_id = new.id
     and strpos(t.title, v_old) > 0;
  return null;
end;
$function$;
revoke execute on function public.follow_provisional_title_labels() from public, anon, authenticated;

drop trigger if exists zz_provisional_labels on public.masters;
create trigger zz_provisional_labels
  after update of title on public.masters
  for each row
  when (old.title_is_provisional and old.title is distinct from new.title)
  execute function public.follow_provisional_title_labels();

-- Backfill: only titles still to be named (the flag stays), their labels by
-- the trigger above.
select set_config('pds.provisional_sync', 'on', false);
update public.masters m
   set title = public.provisional_title_name(t.id)
  from public.project_titles t
 where t.master_id = m.id
   and m.title_is_provisional
   and m.title like 'Sans titre ·%'
   and m.title is distinct from public.provisional_title_name(t.id);
select set_config('pds.provisional_sync', '', false);

-- Labels left behind by a title named before this trigger.
update public.legal_plan_items i
   set subject = case when i.subject like 'Sans titre ·%' then m.title else i.subject end,
       label = replace(i.label, '« ' || i.subject || ' »', '« ' || m.title || ' »')
  from public.masters m
 where m.id = i.master_id and i.subject like 'Sans titre ·%' and m.title <> i.subject;
update public.tasks t
   set title = i.label
  from public.legal_plan_items i
 where i.id = t.legal_plan_item_id
   and t.title like '%« Sans titre ·%' and i.label not like '%« Sans titre ·%';
