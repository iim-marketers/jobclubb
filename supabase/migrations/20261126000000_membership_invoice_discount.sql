-- Free memberships get a ₹0 invoice like any other, and every invoice shows the
-- discount off the original price. list_amount is the original price at the
-- time of the order (paise, GST included); null when there was none.
alter table public.membership_payments
  add column list_amount integer check (list_amount > amount),
  drop constraint membership_payments_amount_check,
  add constraint membership_payments_amount_check check (amount = 0 or amount >= 100),
  drop constraint membership_payments_taxable_amount_check,
  add constraint membership_payments_taxable_amount_check check (taxable_amount >= 0);

-- Unchanged but for skipping ₹0 payments: half of nothing is no commission.
create or replace function public.accrue_franchise_registration_commission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_candidate public.candidates;
  v_franchise public.franchises;
  v_paid_on date := (new.paid_at at time zone 'Asia/Kolkata')::date;
begin
  if new.amount = 0 then
    return new;
  end if;

  select * into v_candidate from public.candidates where id = new.candidate_id;
  if not found or v_candidate.franchise_id is null then
    return new;
  end if;

  if exists (
    select 1 from public.membership_payments
    where candidate_id = new.candidate_id and status = 'paid' and order_id <> new.order_id
  ) then
    return new;
  end if;

  select * into v_franchise from public.franchises where id = v_candidate.franchise_id;
  if v_paid_on < v_franchise.starts_on or v_paid_on > public.franchise_last_day(v_franchise) then
    return new;
  end if;

  insert into public.franchise_commissions (
    franchise_id, candidate_id, candidate_name, kind, base_amount, amount, order_id, earned_at
  ) values (
    v_franchise.id,
    v_candidate.id,
    v_candidate.first_name || ' ' || v_candidate.last_name,
    'registration',
    new.amount,
    round(new.amount / 2.0),
    new.order_id,
    new.paid_at
  )
  on conflict do nothing;
  return new;
end;
$$;
