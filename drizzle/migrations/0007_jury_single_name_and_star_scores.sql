CREATE TABLE public.judge_profiles (judge_id uuid PRIMARY KEY, name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 100), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.judge_profiles TO authenticated;
GRANT ALL ON public.judge_profiles TO service_role;
ALTER TABLE public.judge_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "judges read own name" ON public.judge_profiles FOR SELECT TO authenticated USING(judge_id=auth.uid() AND public.is_judge());
CREATE POLICY "admins read judge names" ON public.judge_profiles FOR SELECT TO authenticated USING(public.is_admin());
CREATE OR REPLACE FUNCTION public.register_judge_name(p_name text) RETURNS public.judge_profiles LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE saved public.judge_profiles;
BEGIN
 IF NOT public.is_judge() THEN RAISE EXCEPTION 'Acesso restrito aos jurados.' USING ERRCODE='42501'; END IF;
 IF p_name IS NULL OR length(trim(p_name)) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'Informe seu nome (até 100 caracteres).'; END IF;
 INSERT INTO public.judge_profiles(judge_id,name) VALUES(auth.uid(),trim(p_name)) RETURNING * INTO saved;
 RETURN saved;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Seu nome já foi cadastrado.' USING ERRCODE='23505';
END;
$$;
REVOKE EXECUTE ON FUNCTION public.register_judge_name(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.register_judge_name(text) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.save_jury_evaluation(p_proposal_id uuid,p_judge_name text,p_thematic numeric,p_technology numeric,p_feasibility numeric,p_lovable numeric)
RETURNS public.jury_evaluations LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE saved public.jury_evaluations; proposal_name text; registered_name text;
BEGIN
 IF NOT public.is_judge() THEN RAISE EXCEPTION 'Seu e-mail não tem permissão para avaliar propostas.' USING ERRCODE='42501'; END IF;
 SELECT name INTO registered_name FROM public.judge_profiles WHERE judge_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Cadastre seu nome no topo da página antes de avaliar.'; END IF;
 IF p_thematic IS NULL OR p_technology IS NULL OR p_feasibility IS NULL OR p_lovable IS NULL OR NOT (p_thematic BETWEEN 1 AND 10 AND p_technology BETWEEN 1 AND 10 AND p_feasibility BETWEEN 1 AND 10 AND p_lovable BETWEEN 1 AND 10 AND p_thematic=trunc(p_thematic) AND p_technology=trunc(p_technology) AND p_feasibility=trunc(p_feasibility) AND p_lovable=trunc(p_lovable)) THEN RAISE EXCEPTION 'Preencha os quatro critérios com notas inteiras de 1 a 10 estrelas.'; END IF;
 SELECT s.team_name INTO proposal_name FROM public.submissions s WHERE s.id=p_proposal_id FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Proposta não encontrada.'; END IF;
 INSERT INTO public.jury_evaluations(proposal_id,judge_id,judge_name,team_name,thematic_score,technology_score,feasibility_score,lovable_score)
 VALUES(p_proposal_id,auth.uid(),registered_name,proposal_name,p_thematic,p_technology,p_feasibility,p_lovable) RETURNING * INTO saved;
 RETURN saved;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Você já salvou uma nota para esta proposta. Não são permitidas alterações.' USING ERRCODE='23505';
END;
$$;