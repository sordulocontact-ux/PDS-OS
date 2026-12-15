-- The inbox poll ran every 10 minutes, day and night (144 calls a day): on
-- the pre-production base, whose deployment had the wrong service key, every
-- call failed after reading the mailbox again and used the whole CPU allowance
-- of the Vercel account (paused on 12/12/2026). Every 30 minutes from 06:00
-- to 19:59 UTC (the working day in Paris, summer and winter): 28 calls a day.
-- alter_job keeps the job's `active` flag: a job paused by hand stays paused.
do $$
declare
  v_job bigint;
begin
  select jobid into v_job from cron.job where jobname = 'pds-inbox-poll';
  if v_job is not null then
    perform cron.alter_job(v_job, schedule := '*/30 6-19 * * *');
  end if;
end;
$$;
