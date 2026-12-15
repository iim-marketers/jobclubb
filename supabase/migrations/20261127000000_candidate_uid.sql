create sequence public.candidate_uid_seq;

alter table public.candidates add column uid text;

update public.candidates c
set uid = 'JC-C-' || lpad(ordered.n::text, 6, '0')
from (select id, row_number() over (order by created_at, id) as n from public.candidates) ordered
where c.id = ordered.id;

select setval('public.candidate_uid_seq', greatest((select count(*) from public.candidates), 1), (select count(*) from public.candidates) > 0);

alter table public.candidates
  alter column uid set default 'JC-C-' || lpad(nextval('public.candidate_uid_seq')::text, 6, '0'),
  alter column uid set not null,
  add constraint candidates_uid_key unique (uid),
  add constraint candidates_uid_format check (uid ~ '^JC-C-[0-9]{6,}$');
