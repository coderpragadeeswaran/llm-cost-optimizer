-- Reports, leads and the daily LLM spend counter.
-- Only the server touches these tables, using the service role key, so row
-- level security is on with no policies: the public anon key can read nothing.

create table public.reports (
  id text primary key,                      -- random, unguessable slug used in the public URL
  created_at timestamptz not null default now(),
  lines jsonb not null,                     -- workload lines, no personal data
  cache_hit_rate numeric not null,
  current_monthly_usd numeric not null,
  optimised_monthly_usd numeric not null
);

create table public.leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id text not null references public.reports (id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_price_alerts boolean not null default false,
  wants_call boolean not null default false
);

create index leads_report_id_idx on public.leads (report_id);

create table public.llm_spend (
  day date primary key,
  spent_usd numeric not null default 0
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.llm_spend enable row level security;

-- Books `amount` for `p_day` only if it fits under `cap`, in one statement so
-- two servers can't both squeeze in under the cap at the same moment.
create function public.reserve_llm_spend(p_day date, amount numeric, cap numeric)
returns boolean
language plpgsql
as $$
declare
  booked boolean;
begin
  insert into public.llm_spend (day, spent_usd) values (p_day, 0) on conflict (day) do nothing;
  update public.llm_spend set spent_usd = spent_usd + amount
    where day = p_day and spent_usd + amount <= cap
    returning true into booked;
  return coalesce(booked, false);
end;
$$;

-- Swaps a booked worst case for what the call really cost.
create function public.settle_llm_spend(p_day date, reserved numeric, actual numeric)
returns void
language sql
as $$
  update public.llm_spend set spent_usd = greatest(0, spent_usd - reserved + actual) where day = p_day;
$$;

revoke execute on function public.reserve_llm_spend(date, numeric, numeric) from public, anon, authenticated;
revoke execute on function public.settle_llm_spend(date, numeric, numeric) from public, anon, authenticated;
