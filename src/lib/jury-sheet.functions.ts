import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const syncJuryToSheet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ evaluationId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const access = await context.supabase.rpc("is_judge");
    if (access.error || !access.data) throw new Error("Acesso restrito aos jurados.");
    const { data: evaluation, error } = await context.supabase.from("jury_evaluations")
      .select("*").eq("id", data.evaluationId).eq("judge_id", context.userId).maybeSingle();
    if (error || !evaluation) throw new Error("Avaliação não encontrada para este jurado.");
    // Privileged projection is used only after own evaluation + judge access verification.
    // Never return submission contact data to the judge.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const proposal = await supabaseAdmin.from("submissions").select("owner_id").eq("id", evaluation.proposal_id).maybeSingle();
    if (proposal.error || !proposal.data) return { ok: false, error: "Não foi possível identificar a proposta salva." };
    const team = await supabaseAdmin.from("teams").select("id").eq("owner_id", proposal.data.owner_id).maybeSingle();
    if (team.error || !team.data) return { ok: false, error: "A proposta não possui um time cadastrado para identificar na planilha." };
    const { appendSheetRow, jurySheetRow, JURY_SHEET_ID } = await import("./sheets.server");
    return appendSheetRow(JURY_SHEET_ID, "'Página1'!A:J", jurySheetRow(evaluation, team.data.id), [9]);
  });