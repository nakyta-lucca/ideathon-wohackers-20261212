import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { juryEvaluationSchema } from "@/lib/jury-scoring";

export const juryOptions = (userId: string) => queryOptions({
  queryKey: ["jury-proposals", userId],
  staleTime: 0,
  queryFn: async () => {
    const access = await supabase.rpc("is_judge");
    if (access.error) throw new Error("Não foi possível verificar seu acesso. Tente novamente.");
    if (!access.data) return { allowed: false, proposals: [], evaluations: [], judgeName: "" };
    const [result, evaluations, profile, judgeProfile, juryOnly] = await Promise.all([
      supabase.rpc("jury_proposals"),
      supabase.from("jury_evaluations").select("*").eq("judge_id", userId),
      supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle(),
      supabase.from("judge_profiles").select("name").eq("judge_id", userId).maybeSingle(),
      supabase.rpc("is_jury_only"),
    ]);
    if (result.error || evaluations.error || profile.error || judgeProfile.error || juryOnly.error) throw new Error("Não foi possível carregar as propostas e suas notas. Tente novamente.");
    return { allowed: true, juryOnly: juryOnly.data === true, proposals: result.data ?? [], evaluations: evaluations.data ?? [], judgeName: judgeProfile.data?.name ?? "", suggestedName: profile.data?.display_name ?? "" };
  },
});

export async function saveJuryEvaluation(input: unknown) {
  const values = juryEvaluationSchema.parse(input);
  const { data, error } = await supabase.rpc("save_jury_evaluation", {
    p_proposal_id: values.proposal_id,
    p_judge_name: values.judge_name,
    p_thematic: values.thematic_score,
    p_technology: values.technology_score,
    p_feasibility: values.feasibility_score,
    p_lovable: values.lovable_score,
    p_justification: values.justification,
  });
  if (error) throw new Error(error.code === "23505" ? "Você já salvou uma nota para esta proposta. Não são permitidas alterações." : "Não foi possível salvar a nota. Confira os dados e tente novamente.");
  return data;
}

export async function registerJudgeName(name: string) {
  const { data, error } = await supabase.rpc("register_judge_name", { p_name: name.trim() });
  if (error) throw new Error(error.code === "23505" ? "Seu nome já foi cadastrado." : "Não foi possível cadastrar seu nome. Confira e tente novamente.");
  return data;
}
