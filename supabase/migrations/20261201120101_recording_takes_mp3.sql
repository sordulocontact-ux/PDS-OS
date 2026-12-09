-- Recordings made by the Mac app (desktop/): the app captures the microphone
-- and the computer's sound itself and writes MP3 (mono, 16 kHz, 32 kbit/s).
-- Its pieces are uploaded like the browser's, and MP3 frames joined end to end
-- are a valid file, so a take can be MP3 too.

alter table public.call_recording_takes
  drop constraint call_recording_takes_mime_check;

alter table public.call_recording_takes
  add constraint call_recording_takes_mime_check
  check ((mime, ext) in (
    ('audio/webm', 'webm'),
    ('audio/mp4', 'm4a'),
    ('audio/mpeg', 'mp3')
  ));
