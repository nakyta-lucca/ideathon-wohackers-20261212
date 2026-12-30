ALTER TABLE public.judge_emails ADD COLUMN jury_only boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.is_jury_only() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS (SELECT 1 FROM auth.users u JOIN public.judge_emails j ON j.email=lower(u.email) WHERE u.id=auth.uid() AND j.jury_only);
$$;
REVOKE EXECUTE ON FUNCTION public.is_jury_only() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_jury_only() TO authenticated, service_role;
CREATE POLICY "jury_only_no_participant_teams" ON public.teams AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT public.is_jury_only())) WITH CHECK (NOT (SELECT public.is_jury_only()));
CREATE POLICY "jury_only_no_participant_submissions" ON public.submissions AS RESTRICTIVE FOR ALL TO authenticated USING (NOT (SELECT public.is_jury_only())) WITH CHECK (NOT (SELECT public.is_jury_only()));