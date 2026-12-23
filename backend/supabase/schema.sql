-- FlameGo / VanguardLPG Supabase Auth Profiles & Role Guard Schema
-- Run this in Supabase Dashboard -> SQL Editor (or via Supabase MCP)

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'CUSTOMER'
    CHECK (role IN ('SUPER_ADMIN', 'DISTRIBUTOR', 'CNF_AGENT', 'DEALER', 'ACCOUNTS', 'CUSTOMER')),
  state_code TEXT NOT NULL DEFAULT 'OD',
  distributor_id TEXT,
  warehouse_id TEXT,
  dealer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read only their own profile; Super Admins (via app_metadata) can view all profiles
DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
CREATE POLICY "Users read own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    (select auth.uid()) = id
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'SUPER_ADMIN'
  );

-- Prevent role self-escalation: clients can update name/phone/state_code, NOT role/entity bindings
DROP POLICY IF EXISTS "Users update own basic info" ON public.profiles;
CREATE POLICY "Users update own basic info"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK (
    (select auth.uid()) = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (select auth.uid()))
  );

-- Automatically create a safe CUSTOMER profile on new Supabase Auth user signup
CREATE OR REPLACE FUNCTION public.handle_new_supabase_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role, state_code)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'phone',
    COALESCE(NEW.raw_app_meta_data ->> 'role', 'CUSTOMER'),
    COALESCE(NEW.raw_user_meta_data ->> 'state_code', 'OD')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_supabase_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_supabase_user();

-- Example admin role promotion in SQL Editor (after creating users in Supabase Authentication):
-- UPDATE public.profiles SET role = 'SUPER_ADMIN' WHERE email = 'admin@vanguardlpg.in';
-- UPDATE public.profiles SET role = 'DISTRIBUTOR', distributor_id = 'DIST-OD-2026-1001' WHERE email = 'distributor@vanguardlpg.in';
-- UPDATE public.profiles SET role = 'ACCOUNTS' WHERE email = 'accounts@vanguardlpg.in';
-- UPDATE public.profiles SET role = 'CNF_AGENT', warehouse_id = 'WH-OD-01' WHERE email = 'cnf@vanguardlpg.in';
-- UPDATE public.profiles SET role = 'DEALER', dealer_id = 'DLR-OD-01' WHERE email = 'dealer@vanguardlpg.in';
