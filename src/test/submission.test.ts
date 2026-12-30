import { describe, expect, it } from "vitest";
import { submissionSchema } from "@/lib/submission";

const proposal = { team_name: "Time Ideathon", leader_name: "Ana Silva", lovable_link: "https://ideathon.lovable.app", summary: "Resumo da solução" };

describe("Nome do líder da proposta", () => {
  it("inclui o nome do líder no conteúdo salvo", () => {
    expect(submissionSchema.parse({ ...proposal, leader_name: " Ana Silva " }).leader_name).toBe("Ana Silva");
  });
  it("não permite salvar proposta sem identificar o líder", () => {
    expect(submissionSchema.safeParse({ ...proposal, leader_name: "  " }).success).toBe(false);
  });
  it("aceita o limite de 100 caracteres para o nome do líder", () => {
    expect(submissionSchema.safeParse({ ...proposal, leader_name: "A".repeat(100) }).success).toBe(true);
    expect(submissionSchema.safeParse({ ...proposal, leader_name: "A".repeat(101) }).success).toBe(false);
  });
  it("aceita resumos com 1.000 caracteres e rejeita 1.001", () => {
    expect(submissionSchema.safeParse({ ...proposal, summary: "A".repeat(1000) }).success).toBe(true);
    expect(submissionSchema.safeParse({ ...proposal, summary: "A".repeat(1001) }).success).toBe(false);
  });
});