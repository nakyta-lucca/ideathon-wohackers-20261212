import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const syncTeamToSheet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ action: z.enum(["cadastro", "alteração"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: team, error } = await context.supabase
      .from("teams").select("id, name, members, updated_at").eq("owner_id", context.userId).maybeSingle();
    if (error || !team) return { ok: false, error: "Não foi possível consultar o time salvo." };
    const { appendSheetRow, teamSheetRow, TEAM_SHEET_ID } = await import("./sheets.server");
    return appendSheetRow(TEAM_SHEET_ID, "'Página1'!A:P", teamSheetRow(team, data.action), Array.from({ length: 15 }, (_, i) => i + 1));
  });
