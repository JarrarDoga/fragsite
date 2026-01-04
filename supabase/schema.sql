-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Links to Auth)
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Fragrances Table (Global Database)
create table fragrances (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  brand text not null,
  image_url text,
  notes jsonb, -- { "top": [], "heart": [], "base": [] }
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. User Collection Table
create table user_collection (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  fragrance_id uuid references fragrances(id) on delete cascade not null,
  user_description text,
  user_vibe_tags text[],
  rating integer check (rating >= 1 and rating <= 10), -- 1-10 scale
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, fragrance_id)
);

-- 4. Personal Vibe Map (AI Learned Preferences)
create table personal_vibe_map (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  keyword text not null, -- e.g. "mysterious"
  note_name text not null, -- e.g. "incense"
  correlation_score float not null, -- 0.0 to 1.0
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Row Level Security (RLS)
alter table profiles enable row level security;
alter table fragrances enable row level security;
alter table user_collection enable row level security;
alter table personal_vibe_map enable row level security;

-- Policies
-- Profiles: Public read, self update
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);

-- Fragrances: Public read, authenticated insert (for now, anyone can add to DB)
create policy "Fragrances are viewable by everyone." on fragrances for select using (true);
create policy "Authenticated users can insert fragrances." on fragrances for insert with check (auth.role() = 'authenticated');

-- User Collection: Private to user
create policy "Users can view own collection." on user_collection for select using (auth.uid() = user_id);
create policy "Users can insert into own collection." on user_collection for insert with check (auth.uid() = user_id);
create policy "Users can update own collection." on user_collection for update using (auth.uid() = user_id);
create policy "Users can delete from own collection." on user_collection for delete using (auth.uid() = user_id);

-- Vibe Map: Private to user
create policy "Users can view own vibe map." on personal_vibe_map for select using (auth.uid() = user_id);
create policy "Users can insert into own vibe map." on personal_vibe_map for insert with check (auth.uid() = user_id);
