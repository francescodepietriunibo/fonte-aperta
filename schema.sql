-- FONTE APERTA — schema completo (SQL Editor di Supabase > Run)

-- PROFILI E REPUTAZIONE -------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null, avatar_url text,
  role text not null default 'contributore' check (role in ('contributore','revisore','admin')),
  approved_count int not null default 0, rejected_count int not null default 0,
  created_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, avatar_url) values (new.id,
    coalesce(nullif(new.raw_user_meta_data->>'full_name',''), nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_reviewer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('revisore','admin'));
$$;

-- ARTICOLI ----------------------------------------------------------
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  status text not null default 'in_revisione' check (status in ('in_revisione','pubblicato','rifiutato')),
  is_updating boolean not null default true,
  kind text not null check (kind in ('Notizie','Approfondimenti')),
  topic text not null, title text not null check (char_length(title) between 3 and 200),
  lead text check (char_length(lead) <= 1000), cover_image text, cover_caption text, infobox jsonb,
  what_happened text check (char_length(what_happened) <= 20000), gallery jsonb not null default '[]',
  who text, context text, changes jsonb not null default '[]', timeline jsonb not null default '[]', sources jsonb not null default '[]',
  author_id uuid not null references public.profiles(id), reviewer_id uuid references public.profiles(id),
  rejection_reason text, published_at timestamptz,
  updated_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create index articles_pub_idx on public.articles (status, published_at desc);

create table public.revision_logs (
  id bigint generated always as identity primary key,
  article_id uuid not null references public.articles(id) on delete cascade,
  actor_id uuid references public.profiles(id), actor_name text not null,
  action text not null check (char_length(action) <= 2000), created_at timestamptz not null default now()
);

-- Contatori, promozione automatica a revisore e registro
create or replace function public.on_article_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = now();
  if new.status is distinct from old.status then
    if new.status = 'pubblicato' then
      update profiles set approved_count = approved_count + 1 where id = new.author_id;
    elsif new.status = 'rifiutato' then
      update profiles set rejected_count = rejected_count + 1 where id = new.author_id;
    end if;
    update profiles set role = 'revisore'
      where id = new.author_id and role = 'contributore' and approved_count >= 5 and rejected_count = 0;
    if found then
      insert into revision_logs (article_id, actor_name, action)
      values (new.id, 'Sistema', 'Autore promosso automaticamente a revisore (5 voci approvate, nessun rifiuto).');
    end if;
  end if;
  return new;
end $$;
create trigger articles_status before update on public.articles for each row execute function public.on_article_status();

-- PROPOSTE DI MODIFICA, SEGNALAZIONI, SEGNALIBRI ------------------
create table public.article_revisions (
  id bigint generated always as identity primary key,
  article_id uuid not null references public.articles(id) on delete cascade,
  proposer_id uuid not null references public.profiles(id), proposed_data jsonb not null,
  edit_summary text not null check (char_length(edit_summary) between 5 and 500),
  status text not null default 'in_revisione' check (status in ('in_revisione','approvata','rifiutata')),
  created_at timestamptz not null default now()
);
create table public.article_reports (
  id bigint generated always as identity primary key,
  article_id uuid not null references public.articles(id) on delete cascade,
  reporter_id uuid references public.profiles(id), reason text not null check (char_length(reason) <= 100),
  details text check (char_length(details) <= 1000),
  status text not null default 'aperta' check (status in ('aperta','risolta')), created_at timestamptz not null default now()
);
create table public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  article_id uuid not null references public.articles(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, article_id)
);

-- RLS -------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.revision_logs enable row level security;
alter table public.article_revisions enable row level security;
alter table public.article_reports enable row level security;
alter table public.bookmarks enable row level security;

create policy "profili pubblici" on public.profiles for select using (true);
-- ruolo e contatori cambiano solo via trigger o SQL: nessuna policy di update

create policy "articoli visibili" on public.articles for select
  using (status = 'pubblicato' or author_id = auth.uid() or public.is_reviewer());
create policy "nuove voci" on public.articles for insert to authenticated with check (
  author_id = auth.uid() and (public.is_reviewer() or (status = 'in_revisione' and reviewer_id is null and published_at is null)));
create policy "revisori modificano" on public.articles for update to authenticated
  using (public.is_reviewer()) with check (public.is_reviewer());

create policy "registro pubblico" on public.revision_logs for select using (exists (select 1 from public.articles a where a.id = article_id));
create policy "scrivi registro" on public.revision_logs for insert to authenticated with check (
  actor_id = auth.uid() and exists (select 1 from public.articles a where a.id = article_id and (a.author_id = auth.uid() or public.is_reviewer())));

create policy "vedi proposte" on public.article_revisions for select using (proposer_id = auth.uid() or public.is_reviewer());
create policy "proponi modifica" on public.article_revisions for insert to authenticated
  with check (proposer_id = auth.uid() and status = 'in_revisione');
create policy "decidi proposte" on public.article_revisions for update to authenticated
  using (public.is_reviewer()) with check (public.is_reviewer());

create policy "segnala" on public.article_reports for insert with check (
  status = 'aperta' and (reporter_id is null or reporter_id = auth.uid()));
create policy "vedi segnalazioni" on public.article_reports for select using (public.is_reviewer());
create policy "chiudi segnalazioni" on public.article_reports for update to authenticated
  using (public.is_reviewer()) with check (public.is_reviewer());

create policy "miei segnalibri" on public.bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

alter publication supabase_realtime add table public.articles;

-- STORAGE: bucket pubblico, max 5 MB, solo immagini ----------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images','article-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy "immagini pubbliche" on storage.objects for select using (bucket_id = 'article-images');
create policy "upload nella propria cartella" on storage.objects for insert to authenticated
  with check (bucket_id = 'article-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- PRIMO ADMIN (dopo esserti registrato sul sito):
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'TUA@EMAIL.it');
