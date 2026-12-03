-- The business manager negotiates the deals, nothing else (Ibé, meeting of
-- 30/11/2026: « le business manager gère que les deals », « rien à voir » with
-- the Finance). He loses read_finance and manage_finance: no Finance page, no
-- treasury or money in to write, no project spend written « as the Finance ».
-- The « business » position keeps them (the Finance = the direction and the
-- business). His deals, contracts, network and artists' budgets are unchanged.
--
-- Everything else unchanged from 20261123200101.
create or replace function public.role_permissions(p_role text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case p_role
    when 'general_director' then
      array['administer', 'assign_projects', 'validate', 'manage_catalog', 'create_projects',
            'view_all_projects', 'archive_records', 'read_feedback', 'manage_network',
            'manage_contracts', 'manage_legal', 'manage_sessions', 'read_artist_budgets',
            'manage_artist_budgets', 'read_finance', 'manage_finance', 'validate_contracts',
            'read_mailbox']
    when 'project_manager' then
      array['pilot_projects', 'manage_catalog', 'manage_network', 'manage_contracts',
            'manage_legal', 'manage_sessions', 'read_artist_budgets']
    when 'creative_director' then array['creative_work', 'manage_network']
    when 'business_manager' then array['negotiate', 'manage_network', 'read_artist_budgets',
                                        'open_deals', 'validate_contracts', 'manage_contracts']
    when 'business' then array['negotiate', 'manage_network', 'read_finance', 'manage_finance',
                               'manage_contracts']
    else array[]::text[]
  end;
$$;
