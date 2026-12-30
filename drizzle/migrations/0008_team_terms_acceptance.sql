ALTER TABLE public.teams ADD COLUMN terms_accepted boolean NOT NULL DEFAULT false,
  ADD COLUMN terms_accepted_at timestamptz,
  ADD COLUMN terms_accepted_by uuid;
CREATE OR REPLACE FUNCTION public.require_team_terms() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.terms_accepted IS NOT TRUE THEN
    RAISE EXCEPTION 'É necessário ler e concordar com os Termos do Edital';
  END IF;
  NEW.terms_accepted_at := now();
  NEW.terms_accepted_by := auth.uid();
  RETURN NEW;
END $$;
CREATE TRIGGER teams_require_terms BEFORE INSERT OR UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.require_team_terms();