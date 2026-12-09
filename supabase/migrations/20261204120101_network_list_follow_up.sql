-- Réseau : suivi des listes (réunion avec Ibé du 30/11/2026, 25:56 à 26:20).
-- « Je crée ma liste, et là on peut directement faire le contact des artistes,
-- et qu'on puisse avoir un suivi de qui a été contacté par le business manager
-- ou non. » The reply of a person of a list (…20261120160101: waiting /
-- replied) could not say « not contacted yet » nor who made the contact.
--
--   1. Three states: to_contact (default) → contacted → replied. « Contacted »
--      carries who and when (contacted_by, contacted_at): a fact written by the
--      gesture or by the app when it sends the e-mail, never by the AI.
--   2. contacted_address: the address the app wrote to (the person's, or her
--      manager's), set by the sending alone; an answer from that address read
--      in PO's mailbox marks the person « replied » (mark_network_list_replies,
--      cron only). A contact noted by hand has none: no e-mail ever changes it.
--   3. The rows of before: « waiting » meant « written to, no answer yet » →
--      contacted, without an author (nobody recorded it).

alter table public.network_list_contacts
  drop constraint network_list_contacts_reply_check;

alter table public.network_list_contacts
  add column contacted_by uuid references public.people (id),
  add column contacted_at timestamptz,
  add column contacted_address text;

update public.network_list_contacts set reply = 'contacted' where reply = 'waiting';

alter table public.network_list_contacts
  alter column reply set default 'to_contact',
  add constraint network_list_contacts_reply_check
    check (reply in ('to_contact', 'contacted', 'replied')),
  -- Nobody contacted yet: no author, no date, no address.
  add constraint network_list_contacts_to_contact_check
    check (reply <> 'to_contact'
           or (contacted_by is null and contacted_at is null and contacted_address is null)),
  add constraint network_list_contacts_address_check
    check (contacted_address is null
           or (contacted_address = lower(btrim(contacted_address))
               and char_length(contacted_address) between 3 and 320));

create index network_list_contacts_address_idx
  on public.network_list_contacts (organization_id, contacted_address)
  where contacted_address is not null and reply = 'contacted';

comment on table public.network_list_contacts is
  'The people of a list of the Réseau and their follow-up (to_contact, contacted: by whom and when, replied). Only the contact''s id: its coordinates keep their own rules.';
comment on column public.network_list_contacts.contacted_address is
  'The address the app wrote to when it sent the e-mail (the person''s or her manager''s); null for a contact noted by hand.';

-- The follow-up of a person, in one gesture. `p_address`: only with
-- « contacted », when the app has just sent the e-mail to that address.
drop function public.set_network_list_reply(uuid, uuid, text);
create function public.set_network_list_reply(
  p_list_id uuid, p_contact_id uuid, p_reply text, p_address text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := public.auth_person_id();
  v_address text := nullif(lower(btrim(p_address)), '');
begin
  if p_reply is null or p_reply not in ('to_contact', 'contacted', 'replied') then
    raise exception 'invalid_reply' using errcode = '22023';
  end if;
  if v_address is not null
     and (p_reply <> 'contacted' or char_length(v_address) not between 3 and 320) then
    raise exception 'invalid_address' using errcode = '22023';
  end if;
  perform public.lock_network_list(p_list_id, true);
  update public.network_list_contacts
     set reply = p_reply,
         reply_changed_by = v_me,
         reply_changed_at = now(),
         -- Back to « to contact »: the contact is forgotten. Contacted from
         -- « to contact », or an e-mail just sent: by me, now. Otherwise
         -- (replied, or back from replied): who contacted stays.
         contacted_by = case
           when p_reply = 'to_contact' then null
           when p_reply = 'contacted' and (reply = 'to_contact' or v_address is not null) then v_me
           else contacted_by end,
         contacted_at = case
           when p_reply = 'to_contact' then null
           when p_reply = 'contacted' and (reply = 'to_contact' or v_address is not null) then now()
           else contacted_at end,
         contacted_address = case
           when p_reply = 'to_contact' then null
           when v_address is not null then v_address
           else contacted_address end
   where list_id = p_list_id and contact_id = p_contact_id
     and (reply is distinct from p_reply or v_address is not null);
  if not found and not exists (select 1 from public.network_list_contacts
                                where list_id = p_list_id and contact_id = p_contact_id) then
    raise exception 'contact_not_in_list' using errcode = 'P0002';
  end if;
end;
$$;
revoke execute on function public.set_network_list_reply(uuid, uuid, text, text) from public, anon;
grant execute on function public.set_network_list_reply(uuid, uuid, text, text) to authenticated;

-- An answer read in PO's mailbox (cron, service role): every person the app
-- wrote to at that address before the answer, still « contacted », has
-- replied. Returns how many rows changed.
create function public.mark_network_list_replies(
  p_organization_id uuid, p_address text, p_received_at timestamptz)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_address text := nullif(lower(btrim(p_address)), '');
  v_count integer;
begin
  if v_address is null or p_organization_id is null then
    return 0;
  end if;
  update public.network_list_contacts
     set reply = 'replied',
         reply_changed_by = null,
         reply_changed_at = coalesce(p_received_at, now())
   where organization_id = p_organization_id
     and reply = 'contacted'
     and contacted_address = v_address
     and contacted_at <= coalesce(p_received_at, now());
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
revoke execute on function public.mark_network_list_replies(uuid, text, timestamptz)
  from public, anon, authenticated;
grant execute on function public.mark_network_list_replies(uuid, text, timestamptz) to service_role;
