CREATE TABLE public.judge_emails (email text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT judge_email_normalized CHECK (email=lower(trim(email)) AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'));
GRANT SELECT,INSERT,DELETE ON public.judge_emails TO authenticated;
GRANT ALL ON public.judge_emails TO service_role;
ALTER TABLE public.judge_emails ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read judges" ON public.judge_emails FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admins add judges" ON public.judge_emails FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "admins remove judges" ON public.judge_emails FOR DELETE TO authenticated USING (public.is_admin());
INSERT INTO public.judge_emails(email) VALUES ('jurado@example.com');
CREATE OR REPLACE FUNCTION public.is_judge() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM auth.users u JOIN public.judge_emails j ON j.email=lower(u.email) WHERE u.id=auth.uid() AND u.email_confirmed_at IS NOT NULL);
$$;
REVOKE EXECUTE ON FUNCTION public.is_judge() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_judge() TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.jury_proposals() RETURNS TABLE(id uuid,team_name text,summary text,lovable_link text) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT public.is_judge() THEN RAISE EXCEPTION 'Seu e-mail não tem permissão para a área dos jurados.' USING ERRCODE='42501'; END IF;
 RETURN QUERY SELECT s.id,s.team_name,s.summary,s.lovable_link FROM public.submissions s ORDER BY s.created_at,s.id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.jury_proposals() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.jury_proposals() TO authenticated,service_role;