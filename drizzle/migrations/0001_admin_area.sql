CREATE TABLE public.admin_emails (
  email text PRIMARY KEY CHECK (email = lower(email)),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.admin_emails TO authenticated;
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users u JOIN public.admin_emails a ON a.email = lower(u.email)
    WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL
  )
$$;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE POLICY "admins read emails" ON public.admin_emails FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admins add emails" ON public.admin_emails FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "admins remove emails" ON public.admin_emails FOR DELETE TO authenticated USING (public.is_admin());

CREATE TABLE public.team_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  action text NOT NULL,
  name text NOT NULL,
  members jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.team_history TO authenticated;
GRANT ALL ON public.team_history TO service_role;
ALTER TABLE public.team_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read history" ON public.team_history FOR SELECT TO authenticated USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.log_team_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.team_history(team_id, owner_id, action, name, members)
  VALUES (NEW.id, NEW.owner_id, CASE WHEN TG_OP = 'INSERT' THEN 'cadastro' ELSE 'alteração' END, NEW.name, NEW.members);
  RETURN NEW;
END $$;
CREATE TRIGGER teams_log AFTER INSERT OR UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.log_team_change();

INSERT INTO public.team_history(team_id, owner_id, action, name, members, created_at)
SELECT id, owner_id, 'cadastro', name, members, created_at FROM public.teams;

CREATE POLICY "admins read teams" ON public.teams FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admins read subs" ON public.submissions FOR SELECT TO authenticated USING (public.is_admin());