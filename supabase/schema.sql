-- Create profiles table
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  email text,
  username text,
  created_at timestamptz default now(),
  primary key (id)
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Create policies
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Handle new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, username)
  values (new.id, new.email, new.raw_user_meta_data ->> 'username');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Create games table
create table public.games (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  pgn text not null,
  analysis jsonb,
  created_at timestamptz default now()
);

alter table public.games enable row level security;

create policy "Users can view their own games"
  on games for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own games"
  on games for insert
  with check ( auth.uid() = user_id );

-- Create puzzles table
create table public.puzzles (
  id uuid default gen_random_uuid() primary key,
  game_id uuid references public.games(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  fen text not null,
  solution text[] not null,
  description text,
  rating int,
  created_at timestamptz default now()
);

alter table public.puzzles enable row level security;

create policy "Users can view their own puzzles"
  on puzzles for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own puzzles"
  on puzzles for insert
  with check ( auth.uid() = user_id );
