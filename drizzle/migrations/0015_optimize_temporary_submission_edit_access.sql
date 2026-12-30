DROP POLICY IF EXISTS "own sub update until 1525" ON public.submissions;

GRANT UPDATE ON public.submissions TO authenticated;

CREATE POLICY "own sub update until 1525" ON public.submissions
FOR UPDATE TO authenticated
USING ((select auth.uid()) = owner_id AND NOT public.is_jury_only() AND now() < timestamptz '2026-12-12 15:25:00-03')
WITH CHECK ((select auth.uid()) = owner_id AND NOT public.is_jury_only() AND now() < timestamptz '2026-12-12 15:25:00-03');