-- =====================================================================
-- ReCiclo: esquema completo do banco no Supabase
-- Rode este arquivo inteiro no SQL Editor (New query > colar > Run).
-- Pode rodar de novo: ele apaga e recria tudo (os dados somem).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Limpeza (inclui a tabela de teste "listings" criada antes)
-- ---------------------------------------------------------------------
drop view if exists conversation_list cascade;
drop view if exists listings_with_owner cascade;
drop table if exists delivery_events cascade;
drop table if exists delivery_orders cascade;
drop table if exists user_reviews cascade;
drop table if exists messages cascade;
drop table if exists conversation_participants cascade;
drop table if exists conversations cascade;
drop table if exists proposals cascade;
drop table if exists saved_listings cascade;
drop table if exists listing_addresses cascade;
drop table if exists review_tickets cascade;
drop table if exists listings cascade;
drop table if exists institutions cascade;
drop table if exists private_profiles cascade;
drop table if exists profiles cascade;
drop trigger if exists on_auth_user_created on auth.users;

-- ---------------------------------------------------------------------
-- 1. Pessoas
-- O login (e-mail e senha) fica no Supabase Auth (auth.users).
-- "profiles" é o que todo mundo pode ver; "private_profiles" só a própria pessoa.
-- ---------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  avatar_url text not null default '',
  bio text,
  neighborhood text not null default '',
  city text not null default '',
  state text not null default '',
  rating numeric(2, 1) not null default 0,
  review_count int not null default 0,
  donations_completed int not null default 0,
  deliveries_completed int not null default 0,
  badges text[] not null default '{}',
  seen_badges text[] not null default '{}',
  phone_verified_at timestamptz,
  email_verified_at timestamptz,
  document_verified_at timestamptz,
  onboarding_seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table private_profiles (
  id uuid primary key references profiles (id) on delete cascade,
  phone text not null default '',
  cep text not null default ''
);

-- Cria o perfil sozinho quando alguém se cadastra.
-- No cadastro, mande os dados em options.data: { name, phone, cep, neighborhood, city, state }
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into profiles (id, name, neighborhood, city, state)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'neighborhood', ''),
    coalesce(new.raw_user_meta_data ->> 'city', ''),
    coalesce(new.raw_user_meta_data ->> 'state', '')
  );
  insert into private_profiles (id, phone, cep)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'cep', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Nota, contadores e verificação só mudam pelo próprio banco, nunca pelo app.
create or replace function protect_profile_stats()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    new.rating := old.rating;
    new.review_count := old.review_count;
    new.donations_completed := old.donations_completed;
    new.deliveries_completed := old.deliveries_completed;
    new.phone_verified_at := old.phone_verified_at;
    new.email_verified_at := old.email_verified_at;
    new.document_verified_at := old.document_verified_at;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_stats
  before update on profiles
  for each row execute function protect_profile_stats();

-- ---------------------------------------------------------------------
-- 2. Instituições (ONGs, cooperativas, brechós, ecopontos)
-- ---------------------------------------------------------------------
create table institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('ONG', 'Cooperativa de Reciclagem', 'Brechó Solidário', 'Ecoponto')),
  logo_url text not null default '',
  description text not null default '',
  accepted_categories text[] not null default '{}',
  address text not null default '',
  neighborhood text not null default '',
  city text not null default '',
  state text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  collection_days text[] not null default '{}',
  collection_time_windows text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Anúncios
-- ---------------------------------------------------------------------
create table listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  category text not null check (category in (
    'Móveis', 'Eletrodomésticos', 'Eletrônicos', 'Roupas e Acessórios',
    'Brinquedos', 'Materiais de Construção', 'Outros'
  )),
  item_type text not null default '',
  condition text not null check (condition in (
    'Novo', 'Seminovo', 'Bom', 'Usado com marcas', 'Precisa de reparo', 'Sucata reciclável'
  )),
  ai_report jsonb, -- laudo da IA inteiro (AIAnalysisReport)
  photos text[] not null default '{}', -- URLs do bucket "listing-photos"
  height_cm numeric not null default 0,
  width_cm numeric not null default 0,
  depth_cm numeric not null default 0,
  weight_kg numeric not null default 0,
  quantity int not null default 1 check (quantity > 0),
  needs_disassembly boolean not null default false,
  destination_type text not null default 'marketplace' check (destination_type in ('marketplace', 'institution')),
  institution_id uuid references institutions (id) on delete set null,
  institution_collection_date date,
  institution_collection_time_window text,
  institution_status text check (institution_status in (
    'solicitacao_enviada', 'aceita_pela_instituicao', 'coleta_agendada', 'coletado', 'cancelado'
  )),
  logistics_type text not null default 'pickup' check (logistics_type in ('pickup', 'delivery', 'both')),
  neighborhood text not null default '',
  city text not null default '',
  state text not null default '',
  available_times text not null default '',
  status text not null default 'disponivel' check (status in (
    'disponivel', 'em_negociacao', 'reservado', 'concluido',
    'em_revisao_profissional', 'verificado_especialista'
  )),
  professional_review_id uuid, -- a chave estrangeira entra depois de review_tickets
  views_count int not null default 0,
  created_at timestamptz not null default now()
);

create index listings_owner_idx on listings (owner_id);
create index listings_status_idx on listings (status, created_at desc);
create index listings_category_idx on listings (category);

-- Endereço completo separado: só aparece para o dono e para quem teve o pedido aceito.
create table listing_addresses (
  listing_id uuid primary key references listings (id) on delete cascade,
  full_address text not null
);

-- Anúncios salvos (o "coração" na página do item)
create table saved_listings (
  user_id uuid not null references profiles (id) on delete cascade,
  listing_id uuid not null references listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- Soma uma visualização sem dar ao app permissão de editar o anúncio dos outros
create or replace function increment_listing_views(p_listing_id uuid)
returns void
language sql
security definer set search_path = public
as $$
  update listings set views_count = views_count + 1 where id = p_listing_id;
$$;

-- ---------------------------------------------------------------------
-- 4. Pedidos de interesse (propostas)
-- ---------------------------------------------------------------------
create table proposals (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete cascade,
  interested_user_id uuid not null references profiles (id) on delete cascade,
  preference_type text not null check (preference_type in ('pickup', 'delivery')),
  message text not null default '',
  proposed_date date,
  proposed_time_window text,
  status text not null default 'pendente' check (status in ('pendente', 'aceito', 'recusado')),
  created_at timestamptz not null default now(),
  unique (listing_id, interested_user_id)
);

create index proposals_listing_idx on proposals (listing_id);
create index proposals_user_idx on proposals (interested_user_id);

-- ---------------------------------------------------------------------
-- 5. Conversas e mensagens
-- ---------------------------------------------------------------------
create table conversations (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete cascade,
  last_message text not null default '',
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table conversation_participants (
  conversation_id uuid not null references conversations (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  last_read_at timestamptz not null default now(), -- base para contar as não lidas
  primary key (conversation_id, user_id)
);

create index conversation_participants_user_idx on conversation_participants (user_id);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations (id) on delete cascade,
  sender_id uuid not null references profiles (id) on delete cascade,
  text text not null default '',
  image_url text, -- caminho no bucket "chat-images"
  action_type text check (action_type in ('pickup_proposal', 'shipping_request')),
  created_at timestamptz not null default now()
);

create index messages_conversation_idx on messages (conversation_id, created_at);

-- Evita recursão nas regras de acesso (RLS) das conversas
create or replace function is_conversation_participant(p_conversation_id uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from conversation_participants
    where conversation_id = p_conversation_id and user_id = auth.uid()
  );
$$;

-- Abre (ou reaproveita) a conversa sobre um anúncio.
-- Quem chama precisa ser o dono do anúncio ou estar falando com ele.
create or replace function get_or_create_conversation(p_listing_id uuid, p_other_user_id uuid default null)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_owner uuid;
  v_other uuid;
  v_conversation uuid;
begin
  if v_me is null then
    raise exception 'É preciso entrar na conta para conversar';
  end if;

  select owner_id into v_owner from listings where id = p_listing_id;
  if v_owner is null then
    raise exception 'Anúncio não encontrado';
  end if;

  v_other := coalesce(p_other_user_id, v_owner);
  if v_other = v_me then
    raise exception 'Não dá para conversar consigo mesmo';
  end if;
  if v_me <> v_owner and v_other <> v_owner then
    raise exception 'A conversa precisa incluir o dono do anúncio';
  end if;

  select c.id into v_conversation
  from conversations c
  join conversation_participants a on a.conversation_id = c.id and a.user_id = v_me
  join conversation_participants b on b.conversation_id = c.id and b.user_id = v_other
  where c.listing_id = p_listing_id
  limit 1;

  if v_conversation is null then
    insert into conversations (listing_id) values (p_listing_id) returning id into v_conversation;
    insert into conversation_participants (conversation_id, user_id)
    values (v_conversation, v_me), (v_conversation, v_other);
  end if;

  return v_conversation;
end;
$$;

-- Toda mensagem nova atualiza a prévia da conversa e marca como lida para quem enviou
create or replace function on_message_created()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update conversations
  set last_message = coalesce(nullif(new.text, ''), 'Foto enviada'),
      last_message_at = new.created_at
  where id = new.conversation_id;

  update conversation_participants
  set last_read_at = new.created_at
  where conversation_id = new.conversation_id and user_id = new.sender_id;

  return new;
end;
$$;

create trigger messages_after_insert
  after insert on messages
  for each row execute function on_message_created();

-- ---------------------------------------------------------------------
-- 6. Revisão por especialista
-- ---------------------------------------------------------------------
create table review_tickets (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  reason text not null default '',
  extra_photos text[] not null default '{}',
  original_condition text not null,
  requested_condition text,
  status text not null default 'em_analise' check (status in ('em_analise', 'verificado', 'rejeitado')),
  final_condition text,
  decision text check (decision in ('aceita', 'ajustada', 'mantida')),
  provider text,
  expert_notes text not null default '',
  estimated_days int not null default 0,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index review_tickets_user_idx on review_tickets (user_id);

alter table listings
  add constraint listings_professional_review_fk
  foreign key (professional_review_id) references review_tickets (id) on delete set null;

-- Abrir revisão liga o ticket ao anúncio; só um anúncio disponível vira "em revisão"
create or replace function on_review_ticket_created()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update listings
  set professional_review_id = new.id,
      status = case when status = 'disponivel' then 'em_revisao_profissional' else status end
  where id = new.listing_id;
  return new;
end;
$$;

create trigger review_tickets_after_insert
  after insert on review_tickets
  for each row execute function on_review_ticket_created();

-- ---------------------------------------------------------------------
-- 7. Fretes
-- ---------------------------------------------------------------------
create table delivery_orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references listings (id) on delete cascade,
  quote_id text not null, -- a cotação é calculada na hora, não fica salva
  buyer_id uuid not null references profiles (id) on delete cascade,
  seller_id uuid not null references profiles (id) on delete cascade,
  partner_name text not null,
  vehicle_label text not null,
  price numeric(10, 2) not null check (price >= 0),
  status text not null default 'aceito' check (status in ('aceito', 'a_caminho_coleta', 'em_transporte', 'entregue')),
  delivery_address text not null,
  created_at timestamptz not null default now()
);

create index delivery_orders_buyer_idx on delivery_orders (buyer_id);
create index delivery_orders_seller_idx on delivery_orders (seller_id);

create table delivery_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references delivery_orders (id) on delete cascade,
  status text not null check (status in ('aceito', 'a_caminho_coleta', 'em_transporte', 'entregue')),
  description text not null default '',
  created_at timestamptz not null default now()
);

create index delivery_events_order_idx on delivery_events (order_id, created_at);

-- Frete confirmado: primeiro evento do rastreio e anúncio reservado
create or replace function on_delivery_order_created()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into delivery_events (order_id, status, description)
  values (new.id, 'aceito', 'Pedido de frete confirmado pela transportadora parceira.');
  update listings set status = 'reservado' where id = new.listing_id;
  return new;
end;
$$;

create trigger delivery_orders_after_insert
  after insert on delivery_orders
  for each row execute function on_delivery_order_created();

-- Frete cancelado: o objeto volta para o Explorar
create or replace function on_delivery_order_deleted()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update listings set status = 'disponivel' where id = old.listing_id and status = 'reservado';
  return old;
end;
$$;

create trigger delivery_orders_after_delete
  after delete on delivery_orders
  for each row execute function on_delivery_order_deleted();

-- ---------------------------------------------------------------------
-- 8. Avaliações entre pessoas
-- ---------------------------------------------------------------------
create table user_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade, -- quem foi avaliado
  author_id uuid not null references profiles (id) on delete cascade,
  listing_id uuid references listings (id) on delete set null,
  rating int not null check (rating between 1 and 5),
  text text not null default '',
  role text not null check (role in ('doou', 'recebeu')),
  item_title text not null default '',
  created_at timestamptz not null default now(),
  check (user_id <> author_id)
);

create index user_reviews_user_idx on user_reviews (user_id, created_at desc);

-- Recalcula a nota média sempre que alguém é avaliado
create or replace function refresh_profile_rating()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_user uuid := coalesce(new.user_id, old.user_id);
begin
  update profiles p
  set rating = coalesce((select round(avg(rating), 1) from user_reviews where user_id = v_user), 0),
      review_count = (select count(*) from user_reviews where user_id = v_user)
  where p.id = v_user;
  return null;
end;
$$;

create trigger user_reviews_refresh_rating
  after insert or update or delete on user_reviews
  for each row execute function refresh_profile_rating();

-- ---------------------------------------------------------------------
-- 9. Views prontas para as telas
-- security_invoker: a view respeita as mesmas regras de acesso das tabelas
-- ---------------------------------------------------------------------
create view listings_with_owner with (security_invoker = true) as
select
  l.*,
  p.name as owner_name,
  p.avatar_url as owner_avatar,
  p.rating as owner_rating
from listings l
join profiles p on p.id = l.owner_id;

-- Lista de conversas de quem está logado, já com a outra pessoa e as não lidas
create view conversation_list with (security_invoker = true) as
select
  c.id,
  c.listing_id,
  l.title as listing_title,
  l.photos[1] as listing_photo,
  l.status as listing_status,
  other.user_id as other_user_id,
  op.name as other_user_name,
  op.avatar_url as other_user_avatar,
  c.last_message,
  c.last_message_at,
  (
    select count(*)::int from messages m
    where m.conversation_id = c.id
      and m.sender_id <> auth.uid()
      and m.created_at > me.last_read_at
  ) as unread_count
from conversations c
join conversation_participants me on me.conversation_id = c.id and me.user_id = auth.uid()
join conversation_participants other on other.conversation_id = c.id and other.user_id <> auth.uid()
join listings l on l.id = c.listing_id
join profiles op on op.id = other.user_id;

-- ---------------------------------------------------------------------
-- 10. Regras de acesso (Row Level Security)
-- auth.uid() é o id de quem está logado; sem login ele é nulo.
-- ---------------------------------------------------------------------
alter table profiles enable row level security;
alter table private_profiles enable row level security;
alter table institutions enable row level security;
alter table listings enable row level security;
alter table listing_addresses enable row level security;
alter table saved_listings enable row level security;
alter table proposals enable row level security;
alter table conversations enable row level security;
alter table conversation_participants enable row level security;
alter table messages enable row level security;
alter table review_tickets enable row level security;
alter table delivery_orders enable row level security;
alter table delivery_events enable row level security;
alter table user_reviews enable row level security;

-- Perfis: públicos para leitura, cada um edita o seu
create policy "perfis visíveis para todos" on profiles for select using (true);
create policy "cada um edita o próprio perfil" on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "dados privados só do dono" on private_profiles for select using (id = auth.uid());
create policy "dono edita dados privados" on private_profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- Instituições: só leitura pelo app (cadastro feito pelo painel)
create policy "instituições visíveis para todos" on institutions for select using (true);

-- Anúncios
create policy "anúncios visíveis para todos" on listings for select using (true);
create policy "logado cria anúncio próprio" on listings for insert with check (owner_id = auth.uid());
create policy "dono edita anúncio" on listings for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "dono apaga anúncio" on listings for delete using (owner_id = auth.uid());

-- Endereço completo: dono, quem teve pedido aceito ou quem contratou frete
create policy "endereço para dono e interessado aceito" on listing_addresses for select using (
  exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid())
  or exists (
    select 1 from proposals p
    where p.listing_id = listing_addresses.listing_id
      and p.interested_user_id = auth.uid()
      and p.status = 'aceito'
  )
  or exists (
    select 1 from delivery_orders d
    where d.listing_id = listing_addresses.listing_id and d.buyer_id = auth.uid()
  )
);
create policy "dono grava endereço" on listing_addresses for all
  using (exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid()))
  with check (exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid()));

-- Salvos
create policy "salvos só do dono" on saved_listings for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Propostas: quem pediu e o dono do anúncio
create policy "proposta visível para as duas partes" on proposals for select using (
  interested_user_id = auth.uid()
  or exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid())
);
create policy "logado envia proposta" on proposals for insert with check (
  interested_user_id = auth.uid()
  and not exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid())
);
create policy "dono do anúncio responde proposta" on proposals for update using (
  exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid())
);
create policy "quem pediu pode desistir" on proposals for delete using (interested_user_id = auth.uid());

-- Conversas: só participantes (criação pela função get_or_create_conversation)
create policy "participantes veem a conversa" on conversations for select
  using (is_conversation_participant(id));
create policy "participantes veem quem está na conversa" on conversation_participants for select
  using (is_conversation_participant(conversation_id));
create policy "cada um marca como lida" on conversation_participants for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "participantes leem mensagens" on messages for select
  using (is_conversation_participant(conversation_id));
create policy "participante envia em seu nome" on messages for insert
  with check (sender_id = auth.uid() and is_conversation_participant(conversation_id));

-- Revisões: quem pediu
create policy "revisão visível para quem pediu" on review_tickets for select using (user_id = auth.uid());
create policy "dono do anúncio pede revisão" on review_tickets for insert with check (
  user_id = auth.uid()
  and exists (select 1 from listings l where l.id = listing_id and l.owner_id = auth.uid())
);
create policy "quem pediu atualiza revisão" on review_tickets for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Fretes: quem recebe e quem doa
create policy "frete visível para as duas partes" on delivery_orders for select
  using (buyer_id = auth.uid() or seller_id = auth.uid());
create policy "quem recebe contrata frete" on delivery_orders for insert
  with check (buyer_id = auth.uid() and buyer_id <> seller_id);
create policy "frete cancelado antes do motorista sair" on delivery_orders for delete
  using (buyer_id = auth.uid() and status = 'aceito');

create policy "rastreio visível para as duas partes" on delivery_events for select using (
  exists (
    select 1 from delivery_orders d
    where d.id = order_id and (d.buyer_id = auth.uid() or d.seller_id = auth.uid())
  )
);

-- Avaliações: públicas; cada um escreve em seu nome
create policy "avaliações visíveis para todos" on user_reviews for select using (true);
create policy "logado avalia outra pessoa" on user_reviews for insert
  with check (author_id = auth.uid());

-- ---------------------------------------------------------------------
-- 11. Arquivos (Supabase Storage)
-- Cada arquivo fica numa pasta com o id de quem enviou: <user_id>/<arquivo>
-- Fotos do chat ficam em <conversation_id>/<arquivo> e são privadas.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('listing-photos', 'listing-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('review-photos', 'review-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('chat-images', 'chat-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "envia na própria pasta" on storage.objects;
drop policy if exists "troca arquivo da própria pasta" on storage.objects;
drop policy if exists "apaga arquivo da própria pasta" on storage.objects;
drop policy if exists "participantes veem fotos do chat" on storage.objects;
drop policy if exists "participantes enviam fotos no chat" on storage.objects;

create policy "envia na própria pasta" on storage.objects for insert to authenticated with check (
  bucket_id in ('avatars', 'listing-photos', 'review-photos')
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "troca arquivo da própria pasta" on storage.objects for update to authenticated using (
  bucket_id in ('avatars', 'listing-photos', 'review-photos')
  and (storage.foldername(name))[1] = auth.uid()::text
);
create policy "apaga arquivo da própria pasta" on storage.objects for delete to authenticated using (
  bucket_id in ('avatars', 'listing-photos', 'review-photos')
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "participantes veem fotos do chat" on storage.objects for select to authenticated using (
  bucket_id = 'chat-images'
  and is_conversation_participant(((storage.foldername(name))[1])::uuid)
);
create policy "participantes enviam fotos no chat" on storage.objects for insert to authenticated with check (
  bucket_id = 'chat-images'
  and is_conversation_participant(((storage.foldername(name))[1])::uuid)
);

-- ---------------------------------------------------------------------
-- 12. Tempo real: mensagens chegam no chat sem recarregar
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table messages;

-- ---------------------------------------------------------------------
-- 13. Dados iniciais: instituições parceiras
-- ---------------------------------------------------------------------
insert into institutions (name, type, logo_url, description, accepted_categories, address, neighborhood, city, state, phone, whatsapp, collection_days, collection_time_windows)
values
  (
    'Associação Viva Bem', 'ONG',
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80',
    'Apoia mais de 120 famílias em situação de vulnerabilidade com acolhimento, roupas e mobiliário básico.',
    array['Móveis', 'Eletrodomésticos', 'Roupas e Acessórios', 'Brinquedos'],
    'Rua das Flores, 450', 'Vila Haro', 'Sorocaba', 'SP', '(15) 3222-1000', '(15) 99777-1000',
    array['Segunda-feira', 'Quarta-feira', 'Sexta-feira'], array['09:00 às 12:00', '14:00 às 17:00']
  ),
  (
    'Cooperativa ReciclaMais', 'Cooperativa de Reciclagem',
    'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=150&auto=format&fit=crop&q=80',
    'Cooperativa de catadores e triagem responsável por descarte correto de eletrônicos, sucata metálica e plásticos rígidos.',
    array['Eletrônicos', 'Eletrodomésticos', 'Materiais de Construção', 'Outros'],
    'Av. dos Trabalhadores, 1280', 'Zona Industrial', 'Sorocaba', 'SP', '(15) 3344-5566', '(15) 99888-5566',
    array['Terça-feira', 'Quinta-feira', 'Sábado'], array['08:30 às 11:30', '13:30 às 16:30']
  ),
  (
    'Brechó Comunitário da Sé', 'Brechó Solidário',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=150&auto=format&fit=crop&q=80',
    'Renda 100% revertida para oficinas profissionalizantes juvenis e distribuição gratuita de agasalhos e calçados.',
    array['Roupas e Acessórios', 'Brinquedos', 'Eletrônicos'],
    'Rua XV de Novembro, 310', 'Centro', 'Sorocaba', 'SP', '(15) 3233-4000', '(15) 99111-4000',
    array['Segunda a Sexta'], array['10:00 às 16:00']
  ),
  (
    'Ecoponto Central Sorocaba', 'Ecoponto',
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=150&auto=format&fit=crop&q=80',
    'Posto oficial municipal de destinação e redistribuição de sobras de reformas, tintas, madeira e eletrodomésticos.',
    array['Materiais de Construção', 'Móveis', 'Eletrodomésticos'],
    'Rua Chile, 89', 'Barcelona', 'Sorocaba', 'SP', '(15) 3211-7788', '(15) 99222-7788',
    array['Segunda a Sábado'], array['08:00 às 17:00']
  );
