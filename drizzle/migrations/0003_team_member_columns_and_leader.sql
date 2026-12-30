ALTER TABLE public.teams
 ADD COLUMN integrante_1_nome text GENERATED ALWAYS AS (members->0->>'name') STORED,
 ADD COLUMN integrante_1_email_contato text GENERATED ALWAYS AS (members->0->>'email') STORED,
 ADD COLUMN integrante_1_whatsapp text GENERATED ALWAYS AS (members->0->>'phone') STORED,
 ADD COLUMN integrante_2_nome text GENERATED ALWAYS AS (members->1->>'name') STORED,
 ADD COLUMN integrante_2_email_contato text GENERATED ALWAYS AS (members->1->>'email') STORED,
 ADD COLUMN integrante_2_whatsapp text GENERATED ALWAYS AS (members->1->>'phone') STORED,
 ADD COLUMN integrante_3_nome text GENERATED ALWAYS AS (members->2->>'name') STORED,
 ADD COLUMN integrante_3_email_contato text GENERATED ALWAYS AS (members->2->>'email') STORED,
 ADD COLUMN integrante_3_whatsapp text GENERATED ALWAYS AS (members->2->>'phone') STORED,
 ADD COLUMN integrante_4_nome text GENERATED ALWAYS AS (members->3->>'name') STORED,
 ADD COLUMN integrante_4_email_contato text GENERATED ALWAYS AS (members->3->>'email') STORED,
 ADD COLUMN integrante_4_whatsapp text GENERATED ALWAYS AS (members->3->>'phone') STORED;
COMMENT ON COLUMN public.teams.members IS 'Canonical member data edited together by the app; integrante_1..4 columns are automatically synchronized projections for database inspection.';
ALTER TABLE public.submissions ADD COLUMN leader_name text NOT NULL DEFAULT '';
COMMENT ON COLUMN public.submissions.leader_name IS 'Nome do líder do time. Propostas anteriores à inclusão do campo não têm nome preenchido até nova edição.';
CREATE OR REPLACE FUNCTION public.validate_submission_leader() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.leader_name := trim(NEW.leader_name);
  IF NEW.leader_name IS NULL OR length(NEW.leader_name) = 0 OR length(NEW.leader_name) > 100 THEN
    RAISE EXCEPTION 'Informe o nome do líder do time (até 100 caracteres)';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER submissions_leader_guard BEFORE INSERT OR UPDATE ON public.submissions FOR EACH ROW EXECUTE FUNCTION public.validate_submission_leader();