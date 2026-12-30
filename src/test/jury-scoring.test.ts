import { describe, expect, it } from "vitest";
import { calculateJuryScore, juryEvaluationSchema, juryScoresSchema } from "@/lib/jury-scoring";
const base = { thematic_score: 1, technology_score: 1, feasibility_score: 1, lovable_score: 1 };
describe("Avaliação ponderada dos jurados", () => {
  it("aplica 60% à temática", () => expect(calculateJuryScore({ ...base, thematic_score: 10 })).toBe(6.4));
  it("aplica 20% à tecnologia", () => expect(calculateJuryScore({ ...base, technology_score: 10 })).toBe(2.8));
  it("aplica 10% à implantação", () => expect(calculateJuryScore({ ...base, feasibility_score: 10 })).toBe(1.9));
  it("aplica 10% ao uso da Lovable", () => expect(calculateJuryScore({ ...base, lovable_score: 10 })).toBe(1.9));
  it("soma as quatro contribuições na escala 1 a 10", () => {
    expect(calculateJuryScore(base)).toBe(1);
    expect(calculateJuryScore({ thematic_score: 10, technology_score: 10, feasibility_score: 10, lovable_score: 10 })).toBe(10);
    expect(calculateJuryScore({ thematic_score: 8, technology_score: 6, feasibility_score: 9, lovable_score: 10 })).toBe(7.9);
  });
  it("rejeita zero, negativos, frações e mais de dez em cada critério", () => {
    for (const key of Object.keys(base)) {
      for (const value of [0,-1,1.5,11]) expect(juryScoresSchema.safeParse({ ...base, [key]: value }).success).toBe(false);
    }
  });
  it("aceita uma a dez estrelas e exige os quatro critérios", () => {
    expect(juryScoresSchema.safeParse(base).success).toBe(true);
    expect(juryScoresSchema.safeParse({ thematic_score: 1 }).success).toBe(false);
    expect(juryScoresSchema.safeParse({ ...base, lovable_score: NaN }).success).toBe(false);
  });
  it("exige nome do jurado para gravar a avaliação", () => {
    expect(juryEvaluationSchema.safeParse({ ...base, proposal_id: "a9809cbb-1234-4123-8123-123456789abc", judge_name: " ", justification: "Justificativa" }).success).toBe(false);
  });
  it("exige justificativa da nota total e remove espaços das extremidades", () => {
    const evaluation = { ...base, proposal_id: "a9809cbb-1234-4123-8123-123456789abc", judge_name: "Jurada" };
    expect(juryEvaluationSchema.safeParse({ ...evaluation, justification: " " }).success).toBe(false);
    expect(juryEvaluationSchema.safeParse({ ...evaluation, justification: "x".repeat(2001) }).success).toBe(false);
    expect(juryEvaluationSchema.parse({ ...evaluation, justification: "  Proposta específica e viável.  " }).justification).toBe("Proposta específica e viável.");
  });
});
