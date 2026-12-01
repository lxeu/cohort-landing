-- Run once in the Supabase SQL editor. Lets the site show the waitlist progress bar.
-- Returns only the number of signups, never any emails: the table itself stays unreadable from the site.
-- Until this is run, the site simply hides the progress bar.

create or replace function public.waitlist_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.waitlist;
$$;

revoke all on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon, authenticated;
