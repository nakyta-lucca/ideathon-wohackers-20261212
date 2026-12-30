import { z } from "zod";

export const juryCriteria = [
  { key: "thematic_score", label: "Alinhamento com a temática proposta", weight: 60 },
  { key: "technology_score", label: "Como a tecnologia está envolvida na solução", weight: 20 },
  { key: "feasibility_score", label: "Ser facilmente implantada sem depender de grandes estruturas e custos", weight: 10 },
  { key: "lovable_score", label: "Utilização da plataforma Lovable para apresentação da solução", weight: 10 },
] as const;

const score = z.number().finite().int("Selecione estrelas inteiras").min(1, "As notas devem ser de 1 a 10").max(10, "As notas devem ser de 1 a 10");
export const juryScoresSchema = z.object({
  thematic_score: score,
  technology_score: score,
  feasibility_score: score,
  lovable_score: score,
});
export type JuryScores = z.infer<typeof juryScoresSchema>;
export const juryEvaluationSchema = juryScoresSchema.extend({
  proposal_id: z.string().uuid(),
  judge_name: z.string().trim().min(1, "Informe o nome do jurado").max(100, "Nome do jurado: máximo de 100 caracteres"),
  justification: z.string().trim().min(1, "Justifique a nota total").max(2000, "A justificativa deve ter até 2.000 caracteres"),
});
export const calculateJuryScore = (scores: JuryScores) => {
  const valid = juryScoresSchema.parse(scores);
  return Math.round((valid.thematic_score * 60 + valid.technology_score * 20 + valid.feasibility_score * 10 + valid.lovable_score * 10) + Number.EPSILON) / 100;
};
