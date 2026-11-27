-- Run once in the Supabase SQL editor. Stores the answer to "How did you hear about Cohort?" on the waitlist form.
-- Until you run it the site still saves signups, just without this answer.
-- The allowed values must match REFERRAL_OPTIONS in src/components/Waitlist.tsx. Null means they skipped the question.

alter table public.waitlist add column if not exists referral text;

alter table public.waitlist drop constraint if exists waitlist_referral_valid;
alter table public.waitlist add constraint waitlist_referral_valid
  check (referral in ('reddit', 'discord', 'linkedin', 'friend', 'poster', 'prof', 'other'));

-- Which channels to repeat: signups per answer, most first.
-- select coalesce(referral, '(skipped)') as heard_from, count(*) as signups
-- from public.waitlist
-- group by 1
-- order by 2 desc;
