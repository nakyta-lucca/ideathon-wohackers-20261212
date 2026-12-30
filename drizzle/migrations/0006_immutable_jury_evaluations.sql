CREATE TABLE public.jury_evaluations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 proposal_id uuid NOT NULL REFERENCES public.submissions(id),
 judge_id uuid NOT NULL,
 judge_name text NOT NULL CHECK(length(trim(judge_name)) BETWEEN 1 AND 100),
 team_name text NOT NULL,
 thematic_score numeric NOT NULL CHECK(thematic_score BETWEEN 0 AND 10),
 technology_score numeric NOT NULL CHECK(technology_score BETWEEN 0 AND 10),
 feasibility_score numeric NOT NULL CHECK(feasibility_score BETWEEN 0 AND 10),
 lovable_score numeric NOT NULL CHECK(lovable_score BETWEEN 0 AND 10),
 final_score numeric GENERATED ALWAYS AS (round(thematic_score*0.6 + technology_score*0.2 + feasibility_score*0.1 + lovable_score*0.1,2)) STORED,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(judge_id,proposal_id)
);
GRANT SELECT ON public.jury_evaluations TO authenticated;
GRANT ALL ON public.jury_evaluations TO service_role;
ALTER TABLE public.jury_evaluations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "judges read own evaluations" ON public.jury_evaluations FOR SELECT TO authenticated USING (judge_id=auth.uid() AND public.is_judge());
CREATE POLICY "admins read evaluations" ON public.jury_evaluations FOR SELECT TO authenticated USING (public.is_admin());
CREATE INDEX jury_evaluations_proposal_idx ON public.jury_evaluations(proposal_id);
CREATE OR REPLACE FUNCTION public.prevent_evaluation_update() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN RAISE EXCEPTION 'Após salvar a nota, não são permitidas alterações.' USING ERRCODE='42501'; END;
$$;
CREATE TRIGGER evaluations_immutable BEFORE UPDATE ON public.jury_evaluations FOR EACH ROW EXECUTE FUNCTION public.prevent_evaluation_update();
CREATE OR REPLACE FUNCTION public.save_jury_evaluation(p_proposal_id uuid,p_judge_name text,p_thematic numeric,p_technology numeric,p_feasibility numeric,p_lovable numeric)
RETURNS public.jury_evaluations LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE saved public.jury_evaluations; proposal_name text;
BEGIN
 IF NOT public.is_judge() THEN RAISE EXCEPTION 'Seu e-mail não tem permissão para avaliar propostas.' USING ERRCODE='42501'; END IF;
 IF p_judge_name IS NULL OR length(trim(p_judge_name)) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Informe o nome do jurado (até 100 caracteres).'; END IF;
 IF p_thematic IS NULL OR p_technology IS NULL OR p_feasibility IS NULL OR p_lovable IS NULL OR NOT (p_thematic BETWEEN 0 AND 10 AND p_technology BETWEEN 0 AND 10 AND p_feasibility BETWEEN 0 AND 10 AND p_lovable BETWEEN 0 AND 10) THEN RAISE EXCEPTION 'Preencha os quatro critérios com notas de 0 a 10.'; END IF;
 SELECT s.team_name INTO proposal_name FROM public.submissions s WHERE s.id=p_proposal_id FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposta não encontrada.'; END IF;
 INSERT INTO public.jury_evaluations(proposal_id,judge_id,judge_name,team_name,thematic_score,technology_score,feasibility_score,lovable_score)
 VALUES(p_proposal_id,auth.uid(),trim(p_judge_name),proposal_name,p_thematic,p_technology,p_feasibility,p_lovable) RETURNING * INTO saved;
 RETURN saved;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Você já salvou uma nota para esta proposta. Não são permitidas alterações.' USING ERRCODE='23505';
END;
$$;
REVOKE EXECUTE ON FUNCTION public.save_jury_evaluation(uuid,text,numeric,numeric,numeric,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_jury_evaluation(uuid,text,numeric,numeric,numeric,numeric) TO authenticated,service_role;