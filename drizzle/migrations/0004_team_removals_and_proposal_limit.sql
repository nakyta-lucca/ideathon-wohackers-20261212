ALTER TABLE public.team_history ADD COLUMN removed_members jsonb NOT NULL DEFAULT '[]'::jsonb;
COMMENT ON COLUMN public.team_history.removed_members IS 'Integrantes excluídos nesta alteração: nome, time e horário; comparação por e-mail de contato.';
CREATE OR REPLACE FUNCTION public.removed_team_members(previous_members jsonb, current_members jsonb, team_name text, removed_at timestamptz)
RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path = public AS $$
 SELECT COALESCE(jsonb_agg(jsonb_build_object('nome', old_member->>'name', 'time', team_name, 'horario', removed_at) ORDER BY position), '[]'::jsonb)
 FROM jsonb_array_elements(previous_members) WITH ORDINALITY AS old_rows(old_member, position)
 WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(current_members) AS new_rows(new_member) WHERE lower(trim(new_member->>'email')) = lower(trim(old_member->>'email')));
$$;
REVOKE EXECUTE ON FUNCTION public.removed_team_members(jsonb,jsonb,text,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.removed_team_members(jsonb,jsonb,text,timestamptz) TO authenticated, service_role;
WITH versions AS (
 SELECT id, name, members, created_at, lag(members) OVER (PARTITION BY team_id ORDER BY created_at,id) AS previous_members, lag(name) OVER (PARTITION BY team_id ORDER BY created_at,id) AS previous_name FROM public.team_history
)
UPDATE public.team_history h SET removed_members = public.removed_team_members(v.previous_members,v.members,v.previous_name,v.created_at) FROM versions v WHERE h.id=v.id AND v.previous_members IS NOT NULL;
CREATE OR REPLACE FUNCTION public.log_team_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.team_history(team_id,owner_id,action,name,members,removed_members)
 VALUES (NEW.id,NEW.owner_id,CASE WHEN TG_OP='INSERT' THEN 'cadastro' ELSE 'alteração' END,NEW.name,NEW.members,CASE WHEN TG_OP='UPDATE' THEN public.removed_team_members(OLD.members,NEW.members,OLD.name,now()) ELSE '[]'::jsonb END);
 RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.ideathon_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_TABLE_NAME='teams' THEN
  IF now() >= timestamptz '2026-12-12 12:00:00-03' THEN RAISE EXCEPTION 'Prazo encerrado: cadastro e alterações de times não são permitidos após 12h de 12/12/2026'; END IF;
  IF jsonb_typeof(NEW.members)<>'array' OR jsonb_array_length(NEW.members)<1 OR jsonb_array_length(NEW.members)>4 THEN RAISE EXCEPTION 'O time deve ter de 1 a 4 integrantes'; END IF;
  IF NOT NEW.consent THEN RAISE EXCEPTION 'É necessário aceitar o envio de dados'; END IF;
  IF length(trim(NEW.name))=0 OR length(NEW.name)>80 THEN RAISE EXCEPTION 'Nome do time inválido'; END IF;
 ELSE
  IF now() >= timestamptz '2026-12-12 15:00:00-03' THEN RAISE EXCEPTION 'Prazo encerrado: submissões não são permitidas após 15h de 12/12/2026'; END IF;
  IF NEW.lovable_link !~* '^https://[a-z0-9.-]*lovable\.(app|dev)(/.*)?$' THEN RAISE EXCEPTION 'Informe um link válido da Lovable'; END IF;
  IF length(NEW.summary)>1000 THEN RAISE EXCEPTION 'O resumo da solução deve ter no máximo 1.000 caracteres'; END IF;
 END IF;
 NEW.updated_at:=now();
 RETURN NEW;
END;
$$;