CREATE TABLE public.teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE DEFAULT auth.uid(),
  name text NOT NULL,
  members jsonb NOT NULL DEFAULT '[]'::jsonb,
  consent boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT ALL ON public.teams TO service_role;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own team select" ON public.teams FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "own team insert" ON public.teams FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "own team update" ON public.teams FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL UNIQUE DEFAULT auth.uid(),
  team_name text NOT NULL,
  lovable_link text NOT NULL,
  summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.submissions TO authenticated;
GRANT ALL ON public.submissions TO service_role;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sub select" ON public.submissions FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "own sub insert" ON public.submissions FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "own sub update" ON public.submissions FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

CREATE OR REPLACE FUNCTION public.ideathon_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF now() >= timestamptz '2026-12-12 15:00:00-03' THEN
    RAISE EXCEPTION 'Prazo encerrado: alterações não são permitidas após 15h de 12/12/2026';
  END IF;
  IF TG_TABLE_NAME = 'teams' THEN
    IF jsonb_typeof(NEW.members) <> 'array' OR jsonb_array_length(NEW.members) < 1 OR jsonb_array_length(NEW.members) > 4 THEN
      RAISE EXCEPTION 'O time deve ter de 1 a 4 integrantes';
    END IF;
    IF NOT NEW.consent THEN RAISE EXCEPTION 'É necessário aceitar o envio de dados'; END IF;
    IF length(trim(NEW.name)) = 0 OR length(NEW.name) > 80 THEN RAISE EXCEPTION 'Nome do time inválido'; END IF;
  ELSE
    IF NEW.lovable_link !~* '^https://[a-z0-9.-]*lovable\.(app|dev)(/.*)?$' THEN RAISE EXCEPTION 'Informe um link válido da Lovable'; END IF;
    IF length(NEW.summary) > 5000 THEN RAISE EXCEPTION 'Resumo muito longo'; END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END $$;
CREATE TRIGGER teams_guard BEFORE INSERT OR UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.ideathon_guard();
CREATE TRIGGER submissions_guard BEFORE INSERT OR UPDATE ON public.submissions FOR EACH ROW EXECUTE FUNCTION public.ideathon_guard();