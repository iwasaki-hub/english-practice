-- Each user's records belong to their Supabase Auth identity.
create table public.profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 100),
  time_zone text not null default 'Asia/Tokyo',
  created_at timestamptz not null default now()
);

create table public.partner_settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  partner_name text not null default 'Katie' check (char_length(partner_name) between 1 and 80),
  level text not null default 'B1-B2',
  speaking_pace text not null default 'slightly slower',
  english_only boolean not null default true,
  correct_before_reply boolean not null default true,
  check_pronunciation boolean not null default true,
  follow_up_on_pause boolean not null default true
);

create table public.bookmarks (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  phrase_id text not null check (char_length(phrase_id) between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, phrase_id)
);

-- Private word bank. Do not publish the learner's source PDF.
create table public.vocabulary (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  headword text not null check (char_length(btrim(headword)) between 1 and 200),
  cefr text check (cefr in ('A1','A2','B1','B2','C1','C2')),
  primary key (user_id, headword)
);

create table public.learning_sessions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  saved_at timestamptz not null default now(),
  situation text check (char_length(situation) between 1 and 80),
  score smallint check (score between 0 and 100),
  primary key (user_id, id),
  unique (user_id, saved_at)
);

-- The same spelling can be used in many sessions or be outside the word bank.
create table public.session_words (
  user_id uuid not null default auth.uid(),
  session_id uuid not null,
  position smallint not null check (position between 1 and 20),
  note text not null check (char_length(note) <= 500 and btrim(note) <> ''),
  headword text generated always as (
    lower(replace(btrim((regexp_split_to_array(note, '[[:space:]]+[—–-][[:space:]]+|[:|]'))[1]), '’', ''''))
  ) stored,
  primary key (user_id, session_id, position),
  foreign key (user_id, session_id) references public.learning_sessions(user_id, id) on delete cascade
);
create index session_words_by_headword on public.session_words (user_id, headword);

-- Keep the original wording and order of feedback from the JSON summary.
do $$
declare
  tab text;
begin
  foreach tab in array array['common_mistakes', 'natural_expressions', 'pronunciation'] loop
    execute format($ddl$
      create table public.%I (
        user_id uuid not null default auth.uid(),
        session_id uuid not null,
        position smallint not null check (position between 1 and 20),
        note text not null check (char_length(note) <= 500 and btrim(note) <> ''),
        primary key (user_id, session_id, position),
        foreign key (user_id, session_id) references public.learning_sessions(user_id, id) on delete cascade
      )
    $ddl$, tab);
  end loop;
end $$;

create table public.challenges (
  user_id uuid not null default auth.uid(),
  session_id uuid not null,
  challenge text not null check (char_length(challenge) <= 500),
  completed_at timestamptz,
  primary key (user_id, session_id),
  foreign key (user_id, session_id) references public.learning_sessions(user_id, id) on delete cascade
);

do $$
declare
  tab text;
begin
  foreach tab in array array[
    'profiles', 'partner_settings', 'bookmarks', 'vocabulary', 'learning_sessions',
    'session_words', 'common_mistakes', 'natural_expressions', 'pronunciation', 'challenges'
  ] loop
    execute format('alter table public.%I enable row level security', tab);
    execute format('revoke all on public.%I from public, anon, authenticated', tab);
    execute format('grant select, insert, update, delete on public.%I to authenticated', tab);
    execute format($policy$
      create policy own_records on public.%I for all to authenticated
      using (user_id = (select auth.uid()))
      with check (user_id = (select auth.uid()))
    $policy$, tab);
  end loop;
end $$;

-- Derive progress so corrections/deletions cannot leave stale counters.
create view public.user_vocabulary with (security_invoker = true) as
select w.user_id, w.headword, min(s.saved_at) as first_used_at,
       max(s.saved_at) as last_used_at, count(distinct w.session_id) as session_count
from public.session_words w
join public.learning_sessions s on s.user_id = w.user_id and s.id = w.session_id
where w.headword <> ''
group by w.user_id, w.headword;

-- Preserve the app's Session shape without maintaining duplicate summary data.
create view public.session_summaries with (security_invoker = true) as
select s.user_id, s.id, s.saved_at as "savedAt", s.situation, s.score,
       array(select note from public.session_words where user_id=s.user_id and session_id=s.id order by position) as words,
       array(select note from public.common_mistakes where user_id=s.user_id and session_id=s.id order by position) as mistakes,
       array(select note from public.natural_expressions where user_id=s.user_id and session_id=s.id order by position) as expressions,
       array(select note from public.pronunciation where user_id=s.user_id and session_id=s.id order by position) as pronunciation,
       coalesce(c.challenge, '') as challenge
from public.learning_sessions s
left join public.challenges c on c.user_id=s.user_id and c.session_id=s.id;

revoke all on public.user_vocabulary, public.session_summaries from public, anon, authenticated;
grant select on public.user_vocabulary, public.session_summaries to authenticated;
