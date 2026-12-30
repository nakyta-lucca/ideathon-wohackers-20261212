ALTER TABLE public.jury_evaluations
  ADD COLUMN justification text,
  ADD CONSTRAINT jury_evaluations_justification_check
  CHECK (justification IS NULL OR length(trim(justification)) BETWEEN 1 AND 2000);

DROP FUNCTION public.save_jury_evaluation(uuid,text,numeric,numeric,numeric,numeric);

CREATE FUNCTION public.save_jury_evaluation(p_proposal_id uuid,p_judge_name text,p_thematic numeric,p_technology numeric,p_feasibility numeric,p_lovable numeric,p_justification text)
RETURNS public.jury_evaluations LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE saved public.jury_evaluations; proposal_name text; registered_name text;
BEGIN
 IF NOT public.is_judge() THEN RAISE EXCEPTION 'Seu e-mail não tem permissão para avaliar propostas.' USING ERRCODE='42501'; END IF;
 SELECT name INTO registered_name FROM public.judge_profiles WHERE judge_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Cadastre seu nome no topo da página antes de avaliar.'; END IF;
 IF p_thematic IS NULL OR p_technology IS NULL OR p_feasibility IS NULL OR p_lovable IS NULL OR NOT (p_thematic BETWEEN 1 AND 10 AND p_technology BETWEEN 1 AND 10 AND p_feasibility BETWEEN 1 AND 10 AND p_lovable BETWEEN 1 AND 10 AND p_thematic=trunc(p_thematic) AND p_technology=trunc(p_technology) AND p_feasibility=trunc(p_feasibility) AND p_lovable=trunc(p_lovable)) THEN RAISE EXCEPTION 'Preencha os quatro critérios com notas inteiras de 1 a 10 estrelas.'; END IF;
 IF p_justification IS NULL OR length(trim(p_justification)) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Justifique a nota total em até 2.000 caracteres.'; END IF;
 SELECT s.team_name INTO proposal_name FROM public.submissions s WHERE s.id=p_proposal_id FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposta não encontrada.'; END IF;
 INSERT INTO public.jury_evaluations(proposal_id,judge_id,judge_name,team_name,thematic_score,technology_score,feasibility_score,lovable_score,justification)
 VALUES(p_proposal_id,auth.uid(),registered_name,proposal_name,p_thematic,p_technology,p_feasibility,p_lovable,trim(p_justification)) RETURNING * INTO saved;
 RETURN saved;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Você já salvou uma nota para esta proposta. Não são permitidas alterações.' USING ERRCODE='23505';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.save_jury_evaluation(uuid,text,numeric,numeric,numeric,numeric,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_jury_evaluation(uuid,text,numeric,numeric,numeric,numeric,text) TO authenticated,service_role;