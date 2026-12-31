-- One transaction for a complete coaching summary. An identical retry is safe.
create function public.save_learning_session(
  p_user_id uuid, p_saved_at timestamptz, p_words text[], p_mistakes text[],
  p_expressions text[], p_pronunciation text[], p_score smallint, p_challenge text
) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  session_key uuid;
begin
  if auth.uid() is null or auth.uid() is distinct from p_user_id then
    raise exception 'Invalid account' using errcode = '42501';
  end if;
  if p_words is null or p_mistakes is null or p_expressions is null or p_pronunciation is null then
    raise exception 'Feedback arrays are required';
  end if;

  insert into public.learning_sessions(user_id, saved_at, score)
    values (p_user_id, p_saved_at, p_score)
    on conflict (user_id, saved_at) do nothing returning id into session_key;
  if session_key is null then
    select id into session_key from public.session_summaries
      where user_id = p_user_id and "savedAt" = p_saved_at
        and score is not distinct from p_score and challenge = p_challenge
        and words = p_words and mistakes = p_mistakes
        and expressions = p_expressions and pronunciation = p_pronunciation;
    if session_key is null then
      raise exception 'Different summary already saved at this time' using errcode = '23505';
    end if;
    return session_key;
  end if;

  insert into public.session_words(session_id, position, note)
    select session_key, n, item from unnest(p_words) with ordinality as t(item,n);
  insert into public.common_mistakes(session_id, position, note)
    select session_key, n, item from unnest(p_mistakes) with ordinality as t(item,n);
  insert into public.natural_expressions(session_id, position, note)
    select session_key, n, item from unnest(p_expressions) with ordinality as t(item,n);
  insert into public.pronunciation(session_id, position, note)
    select session_key, n, item from unnest(p_pronunciation) with ordinality as t(item,n);
  insert into public.challenges(session_id, challenge) values (session_key, p_challenge);
  return session_key;
end;
$$;

revoke execute on function public.save_learning_session(uuid,timestamptz,text[],text[],text[],text[],smallint,text)
  from public, anon;
grant execute on function public.save_learning_session(uuid,timestamptz,text[],text[],text[],text[],smallint,text)
  to authenticated;
