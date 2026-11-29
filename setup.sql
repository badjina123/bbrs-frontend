create table contenus (cle text primary key, valeur text);
create table portfolio (id uuid primary key default gen_random_uuid(), titre text, description text, image_url text, created_at timestamptz default now());
create table tarifs (id uuid primary key default gen_random_uuid(), nom text, prix text, description text, ordre bigint);
create table documents (id uuid primary key default gen_random_uuid(), titre text, url text, created_at timestamptz default now());
create table demandes (id uuid primary key default gen_random_uuid(), nom text, email text, telephone text, message text, created_at timestamptz default now());

alter table contenus enable row level security;
alter table portfolio enable row level security;
alter table tarifs enable row level security;
alter table documents enable row level security;
alter table demandes enable row level security;

-- Lecture publique du contenu
create policy "lecture" on contenus for select using (true);
create policy "lecture" on portfolio for select using (true);
create policy "lecture" on tarifs for select using (true);
create policy "lecture" on documents for select using (true);
-- Tout visiteur peut envoyer une demande
create policy "envoi" on demandes for insert with check (true);
-- Seul vous (connecté) modifiez tout
create policy "admin" on contenus for all to authenticated using (true) with check (true);
create policy "admin" on portfolio for all to authenticated using (true) with check (true);
create policy "admin" on tarifs for all to authenticated using (true) with check (true);
create policy "admin" on documents for all to authenticated using (true) with check (true);
create policy "admin" on demandes for all to authenticated using (true) with check (true);

-- Stockage des photos et documents Word
insert into storage.buckets (id, name, public) values ('medias','medias',true);
create policy "lecture medias" on storage.objects for select using (bucket_id='medias');
create policy "envoi medias" on storage.objects for insert to authenticated with check (bucket_id='medias');
create policy "suppression medias" on storage.objects for delete to authenticated using (bucket_id='medias');