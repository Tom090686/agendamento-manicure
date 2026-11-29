-- Execute este SQL no editor do Supabase (SQL Editor)

-- Configurações do negócio
create table if not exists config (
  id bigint generated always as identity primary key,
  nome text,
  whatsapp text
);

-- Serviços oferecidos
create table if not exists servicos (
  id bigint generated always as identity primary key,
  nome text not null,
  preco numeric(10,2) not null,
  descricao text
);

-- Agendamentos
create table if not exists agendamentos (
  id bigint generated always as identity primary key,
  data date not null,
  hora text not null,
  nome text not null,
  telefone text,
  servico_id bigint references servicos(id),
  servico_nome text not null,
  preco numeric(10,2) not null,
  status text not null default 'confirmado',
  criado_em timestamptz default now()
);

-- Dias bloqueados (folga)
create table if not exists bloqueios (
  id bigint generated always as identity primary key,
  data date not null
);

-- ===== Segurança (RLS) =====
alter table config enable row level security;
alter table servicos enable row level security;
alter table agendamentos enable row level security;
alter table bloqueios enable row level security;

-- Leitura pública (clientes precisam ver serviços, horários, config)
create policy "leitura publica config" on config for select using (true);
create policy "leitura publica servicos" on servicos for select using (true);
create policy "leitura publica agendamentos" on agendamentos for select using (true);
create policy "leitura publica bloqueios" on bloqueios for select using (true);

-- Qualquer pessoa pode criar agendamento (a cliente)
create policy "criar agendamento" on agendamentos for insert with check (true);

-- Alterações (cancelar/confirmar, criar/remover serviços, bloqueios, config) só para o usuário logado (a manicure)
create policy "agendamentos escrita admin" on agendamentos for update using (auth.role() = 'authenticated');
create policy "servicos escrita admin" on servicos for all using (auth.role() = 'authenticated');
create policy "bloqueios escrita admin" on bloqueios for all using (auth.role() = 'authenticated');
create policy "config escrita admin" on config for all using (auth.role() = 'authenticated');

-- Dados iniciais de exemplo
insert into config (nome, whatsapp) values ('Nail Designer', '5511999999999');
insert into servicos (nome, preco, descricao) values
  ('Alongamento em fibra de vidro', 150.00, 'Com desenho incluso'),
  ('Esmaltação em gel', 60.00, 'Duração de até 21 dias'),
  ('Manicure clássica', 35.00, 'Cutilagem + esmaltação comum'),
  ('Blindagem de unhas', 45.00, null);
