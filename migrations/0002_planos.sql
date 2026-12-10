create table if not exists plano (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  nome text not null,
  meta numeric not null,
  anos integer not null,
  taxa_anual numeric not null,
  saldo_inicial numeric not null,
  usa_inflacao boolean not null,
  inflacao_anual numeric not null,
  reajustar_aporte boolean not null,
  mes_inicio text not null,
  aporte_planejado numeric not null,
  status text not null default 'ATIVO',
  criado_em timestamptz not null default now()
);

create index if not exists plano_user_id_idx on plano (user_id);

create table if not exists lancamento (
  id text primary key,
  plano_id text not null references plano (id) on delete cascade,
  competencia text not null,
  aporte numeric not null,
  saldo_final numeric not null,
  criado_em timestamptz not null default now(),
  unique (plano_id, competencia)
);

create index if not exists lancamento_plano_id_idx on lancamento (plano_id);
