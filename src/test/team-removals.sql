-- Read-only database regression tests: each division raises on a failed assertion.
WITH result AS (
 SELECT public.removed_team_members(
  '[{"name":"Ana","email":"ana@example.com"},{"name":"Bia","email":"bia@example.com"}]'::jsonb,
  '[{"name":"Ana atualizada","email":" ANA@example.com "}]'::jsonb,
  'Time original','2026-12-07T20:00:00-03:00'::timestamptz) AS removed
)
SELECT 1 / ((jsonb_array_length(removed)=1 AND removed->0->>'nome'='Bia' AND removed->0->>'time'='Time original' AND (removed->0->>'horario')::timestamptz='2026-12-07T20:00:00-03:00'::timestamptz)::integer) AS removal_test FROM result;
SELECT 1 / ((public.removed_team_members('[{"name":"Ana","email":"ana@example.com"}]','[{"name":"Ana","email":"ana@example.com"},{"name":"Bia","email":"bia@example.com"}]','Time','2026-12-07T20:00:00-03:00')='[]'::jsonb)::integer) AS addition_is_not_removal;
