import { z } from "zod";
import { isLovableLink } from "@/lib/deadline";

export const submissionSchema = z.object({
  team_name: z.string().trim().min(1, "Informe o nome do time").max(80, "Nome do time muito longo"),
  leader_name: z.string().trim().min(1, "Informe o nome do líder do time").max(100, "Nome do líder muito longo (até 100 caracteres)"),
  lovable_link: z.string().trim().refine(isLovableLink, "Informe um link válido da Lovable (https://...lovable.app)"),
  summary: z.string().max(1000, "O resumo da solução deve ter no máximo 1.000 caracteres").trim().min(1, "Escreva o resumo da solução"),
});