-- La Planche du Brief de sortie (proto briefs-moins-algo.html, « Planche 3 »,
-- validé par Sacha le 04/12/2026): an action of the Brief has one of eight
-- types, chosen in « + Action » (large tiles) and changed in its panel:
-- clip / vidéo, contenus réseaux, playlisting, presse, influence,
-- pochette / visuel, événement, autre.
--
-- What the base knew was not enough to say it: a lever's `family` puts
-- presse, influence and playlisting in one bucket (promotion_distribution),
-- and a content's `format` is its technical spec (« 9:16, 15 s »). The type
-- was read from the action's words (lib/marketing/actions/kinds.ts), which
-- an action renamed would change. It is now stored when a person chose it;
-- null keeps the reading from the words, for every action written before.
-- A content type (clip, social, visual) is a line of strategy_deliverables,
-- the others a lever without deliverable (lib/marketing/planche/types.ts).

alter table public.strategy_deliverables
  add column action_type text,
  add constraint strategy_deliverables_action_type_check
    check (action_type in ('clip', 'social', 'playlist', 'press',
                           'influence', 'visual', 'event', 'other'));

alter table public.levers
  add column action_type text,
  add constraint levers_action_type_check
    check (action_type in ('clip', 'social', 'playlist', 'press',
                           'influence', 'visual', 'event', 'other'));

-- Written by the owner while the strategy is open, under the existing
-- policies (strategy_deliverables_*_editable, levers_*_editable).
grant insert (action_type), update (action_type)
  on public.strategy_deliverables to authenticated;
grant insert (action_type), update (action_type)
  on public.levers to authenticated;
