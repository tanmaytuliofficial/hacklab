-- ==============================================================================
-- HACKLAB COMMUNITY & COMMAND CENTER — SUPABASE DATABASE SCHEMA & RLS POLICIES
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CUSTOM TYPES
CREATE TYPE user_role AS ENUM (
  'PRESIDENT',
  'SUPER_ADMIN',
  'VICE_PRESIDENT',
  'CORE_COUNCIL',
  'DIVISION_LEAD',
  'TEAM_MEMBER'
);

CREATE TYPE member_status AS ENUM (
  'active',
  'inactive',
  'suspended',
  'pending'
);

CREATE TYPE project_status AS ENUM (
  'planning',
  'in_progress',
  'completed',
  'archived'
);

CREATE TYPE hackathon_result AS ENUM (
  'winner',
  '1st_runner_up',
  '2nd_runner_up',
  'finalist',
  'participant',
  'upcoming'
);

CREATE TYPE event_type AS ENUM (
  'hackathon',
  'workshop',
  'tech_talk',
  'meetup',
  'demo_day'
);

CREATE TYPE task_priority AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE task_status AS ENUM (
  'todo',
  'in_progress',
  'review',
  'done'
);

-- 3. DIVISIONS TABLE
CREATE TABLE IF NOT EXISTS public.divisions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  badge TEXT NOT NULL,
  focus TEXT NOT NULL,
  description TEXT NOT NULL,
  lead_id UUID,
  lead_name TEXT,
  lead_avatar TEXT,
  member_count INT DEFAULT 0,
  project_count INT DEFAULT 0,
  activities TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PROFILES TABLE (Linked with auth.users — single unified identity table)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role user_role DEFAULT 'TEAM_MEMBER' NOT NULL,
  designation TEXT DEFAULT 'Member' NOT NULL,
  division_id TEXT REFERENCES public.divisions(id) ON DELETE SET NULL,
  member_id TEXT UNIQUE NOT NULL,
  college TEXT,
  course TEXT,
  year TEXT,
  phone TEXT,
  skills TEXT[] DEFAULT '{}',
  bio TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  instagram_url TEXT,
  twitter_url TEXT,
  portfolio_url TEXT,
  status member_status DEFAULT 'active' NOT NULL,
  points INT DEFAULT 100 NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  qr_code_data TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unified identifier lookup (email, phone, username, or member_id -> auth email)
CREATE OR REPLACE FUNCTION public.resolve_login_email(p_identifier TEXT)
RETURNS TEXT AS $$
DECLARE
  clean TEXT := trim(p_identifier);
  clean_handle TEXT := ltrim(trim(p_identifier), '@');
  clean_digits TEXT := regexp_replace(trim(p_identifier), '[^0-9]', '', 'g');
  found_email TEXT;
BEGIN
  SELECT email INTO found_email
  FROM public.profiles
  WHERE lower(email) = lower(clean)
     OR lower(member_id) = lower(clean)
     OR (username IS NOT NULL AND lower(username) = lower(clean_handle))
     OR (
       phone IS NOT NULL
       AND clean_digits <> ''
       AND (
         regexp_replace(phone, '[^0-9]', '', 'g') = clean_digits
         OR right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = right(clean_digits, 10)
       )
     )
  LIMIT 1;

  RETURN found_email;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 5. MEMBERSHIP APPLICATIONS
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  college TEXT NOT NULL,
  course TEXT NOT NULL,
  year TEXT NOT NULL,
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  github TEXT NOT NULL,
  linkedin TEXT,
  why_join TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES public.profiles(id),
  reviewed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  division_id TEXT REFERENCES public.divisions(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  contributor_ids UUID[] DEFAULT '{}',
  tech_stack TEXT[] DEFAULT '{}',
  github_url TEXT NOT NULL,
  demo_url TEXT,
  banner_url TEXT,
  status project_status DEFAULT 'in_progress',
  featured BOOLEAN DEFAULT false,
  stars_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. HACKATHONS TABLE
CREATE TABLE IF NOT EXISTS public.hackathons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  organizer TEXT NOT NULL,
  date DATE NOT NULL,
  location TEXT NOT NULL,
  mode TEXT DEFAULT 'hybrid',
  project_title TEXT NOT NULL,
  team_name TEXT NOT NULL,
  team_member_ids UUID[] DEFAULT '{}',
  result hackathon_result DEFAULT 'upcoming',
  prize TEXT,
  certificate_url TEXT,
  badge TEXT,
  story TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type event_type DEFAULT 'workshop',
  description TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  location TEXT NOT NULL,
  is_virtual BOOLEAN DEFAULT false,
  virtual_link TEXT,
  banner_url TEXT,
  status TEXT DEFAULT 'upcoming',
  registration_count INT DEFAULT 0,
  max_registrations INT DEFAULT 100,
  speaker JSONB,
  schedule JSONB,
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. EVENT REGISTRATIONS
CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'confirmed',
  UNIQUE(event_id, user_id)
);

-- 10. ACHIEVEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  member_ids UUID[] DEFAULT '{}',
  project_ids UUID[] DEFAULT '{}',
  certificate_url TEXT,
  badge_url TEXT,
  award_amount TEXT,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT DEFAULT 'normal',
  author_id UUID REFERENCES public.profiles(id),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  target_role TEXT DEFAULT 'ALL',
  pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_by UUID REFERENCES public.profiles(id),
  division_id TEXT REFERENCES public.divisions(id) ON DELETE SET NULL,
  priority task_priority DEFAULT 'medium',
  status task_status DEFAULT 'todo',
  due_date DATE,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. REWARDS & REDEMPTIONS
CREATE TABLE IF NOT EXISTS public.rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  points_cost INT NOT NULL,
  category TEXT NOT NULL,
  stock INT DEFAULT 10,
  icon TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reward_redemptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reward_id UUID REFERENCES public.rewards(id) ON DELETE CASCADE,
  reward_title TEXT NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  points_spent INT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'fulfilled', 'rejected')),
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- 14. WALLET TRANSACTIONS
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('credit', 'debit')),
  amount INT NOT NULL,
  reason TEXT NOT NULL,
  reference_id TEXT,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. GALLERY ITEMS
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type TEXT DEFAULT 'image' CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  album TEXT NOT NULL,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  date DATE,
  caption TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID,
  user_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  details TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 17. WEBSITE CMS CONTENT & SETTINGS
CREATE TABLE IF NOT EXISTS public.website_content (
  key TEXT PRIMARY KEY,
  content JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_settings (
  id TEXT PRIMARY KEY DEFAULT 'global_settings',
  settings JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hackathons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Helper functions for checking roles
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT role IN ('PRESIDENT', 'SUPER_ADMIN') FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_core_or_admin()
RETURNS BOOLEAN AS $$
  SELECT role IN ('PRESIDENT', 'SUPER_ADMIN', 'VICE_PRESIDENT', 'CORE_COUNCIL') FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 1. PROFILES RLS
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (status = 'active');

CREATE POLICY "Users can update own non-sensitive profile fields"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND 
    role = (SELECT role FROM public.profiles WHERE id = auth.uid()) -- Prevents self-elevation
  );

CREATE POLICY "Admins have full access on profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin());

-- 2. PUBLIC READ POLICIES
CREATE POLICY "Public read divisions" ON public.divisions FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public read hackathons" ON public.hackathons FOR SELECT USING (true);
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Public read gallery" ON public.gallery_items FOR SELECT USING (true);
CREATE POLICY "Public read cms content" ON public.website_content FOR SELECT USING (true);

-- 3. APPLICATIONS RLS
CREATE POLICY "Anyone can submit an application"
  ON public.applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view and review applications"
  ON public.applications FOR ALL
  USING (public.is_core_or_admin());

-- 4. ADMINISTRATIVE CRUD POLICIES
CREATE POLICY "Admins full access to divisions" ON public.divisions FOR ALL USING (public.is_admin());
CREATE POLICY "Admins full access to projects" ON public.projects FOR ALL USING (public.is_core_or_admin());
CREATE POLICY "Admins full access to hackathons" ON public.hackathons FOR ALL USING (public.is_core_or_admin());
CREATE POLICY "Admins full access to events" ON public.events FOR ALL USING (public.is_core_or_admin());
CREATE POLICY "Admins full access to achievements" ON public.achievements FOR ALL USING (public.is_admin());
CREATE POLICY "Admins full access to announcements" ON public.announcements FOR ALL USING (public.is_core_or_admin());
CREATE POLICY "Admins full access to rewards" ON public.rewards FOR ALL USING (public.is_admin());
CREATE POLICY "Admins full access to wallet" ON public.wallet_transactions FOR ALL USING (public.is_admin());
CREATE POLICY "Admins full access to gallery" ON public.gallery_items FOR ALL USING (public.is_core_or_admin());
CREATE POLICY "Admins full access to cms" ON public.website_content FOR ALL USING (public.is_admin());
CREATE POLICY "Admins full access to settings" ON public.admin_settings FOR ALL USING (public.is_admin());
CREATE POLICY "Admins view activity logs" ON public.activity_logs FOR SELECT USING (public.is_admin());

-- 5. TASKS RLS
CREATE POLICY "Members view assigned tasks"
  ON public.tasks FOR SELECT
  USING (assigned_to = auth.uid() OR public.is_core_or_admin());

CREATE POLICY "Members update assigned task status"
  ON public.tasks FOR UPDATE
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "Admins full task access"
  ON public.tasks FOR ALL
  USING (public.is_core_or_admin());

-- 6. WALLET & REWARDS RLS
CREATE POLICY "Members view own wallet transactions"
  ON public.wallet_transactions FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Members can redeem rewards"
  ON public.reward_redemptions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Members view own redemptions"
  ON public.reward_redemptions FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());
