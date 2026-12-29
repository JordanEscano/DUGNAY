-- One chat for each pair of people.
-- Run this ONCE in Supabase > SQL Editor, after 002_donation_appointments.sql.
-- All messages are kept. Extra chats are merged into one.

begin;

-- For each pair, keep the chat with the newest message
create temp table chat_merge on commit drop as
select id, first_value(id) over (
  partition by user_one, user_two
  order by last_at desc nulls last, created_at desc, id
) as keep_id
from (
  select c.*, (select max(m.created_at) from public.messages m where m.conversation_id = c.id) as last_at
  from public.conversations c
) x;

-- Remember the newest request each pair talked about
create temp table chat_request on commit drop as
select distinct on (c.user_one, c.user_two) c.user_one, c.user_two, c.request_id
from public.conversations c
join public.blood_requests r on r.id = c.request_id
order by c.user_one, c.user_two, r.created_at desc;

update public.messages m set conversation_id = k.keep_id
from chat_merge k
where m.conversation_id = k.id and k.id <> k.keep_id;

delete from public.conversations c using chat_merge k
where c.id = k.id and k.id <> k.keep_id;

update public.conversations c set request_id = q.request_id
from chat_request q
where c.user_one = q.user_one and c.user_two = q.user_two;

-- Stop extra chats from being made again.
-- Deleting a request must not delete the whole chat.
alter table public.conversations
  drop constraint conversations_request_id_user_one_user_two_key,
  add constraint conversations_pair_key unique (user_one, user_two),
  drop constraint conversations_request_id_fkey,
  add constraint conversations_request_id_fkey
    foreign key (request_id) references public.blood_requests(id) on delete set null;

commit;