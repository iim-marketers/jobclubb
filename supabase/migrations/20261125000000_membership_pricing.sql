-- The candidate membership price, set from the admin panel. One row. Paise, GST
-- included. At 0 candidates activate without paying; list_amount is shown struck
-- through.
create table public.membership_pricing (
  id boolean primary key default true check (id),
  amount integer not null check (amount = 0 or amount between 100 and 100000000),
  list_amount integer check (list_amount > amount and list_amount <= 100000000),
  updated_at timestamptz not null default now()
);

insert into public.membership_pricing (amount, list_amount) values (0, 499900);

alter table public.membership_pricing enable row level security;

revoke all on public.membership_pricing from anon, authenticated;
grant select, update on public.membership_pricing to service_role;
