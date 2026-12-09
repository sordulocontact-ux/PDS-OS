-- Tables joined to a question to PO (ticket « PO : créer des dépenses et des
-- budgets (depuis un Excel) », Ibé, 30/11/2026: « j'ai envoyé un Excel avec
-- les budgets… »).
--
-- Same private bucket as the images (20261113800101), same policies (one's
-- own folder only, nobody else reads it): only the accepted types widen to
-- Excel (.xlsx) and CSV. Read by the server as text with the member's
-- session (lib/assistant/sheets.ts), removed with its conversation. The old
-- .xls format is not accepted. The 5 MB bound stays.

update storage.buckets
   set allowed_mime_types = array[
         'image/jpeg', 'image/png', 'image/webp', 'image/gif',
         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
         'text/csv'
       ]
 where id = 'assistant-images';
