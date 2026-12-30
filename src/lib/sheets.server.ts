export type SheetCell = string | number;
export const TEAM_SHEET_ID = process.env["TEAM_SHEET_ID"] ?? "";
export const JURY_SHEET_ID = process.env["JURY_SHEET_ID"] ?? "";
const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_sheets/v4";

export const sheetDate = (date: string) => new Date(date).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
export function teamSheetRow(team: { id: string; name: string; members: unknown; updated_at: string }, action: "cadastro" | "alteração"): SheetCell[] {
  const members = (Array.isArray(team.members) ? team.members : []) as { name?: string; email?: string; phone?: string }[];
  return [action, team.name, ...Array.from({ length: 4 }, (_, i) => {
    const member = members[i];
    return [member?.name ?? "", member?.email ?? "", member?.phone ?? ""];
  }).flat(), sheetDate(team.updated_at), team.id];
}
export function jurySheetRow(evaluation: { id: string; judge_name: string; team_name: string; thematic_score: number; technology_score: number; feasibility_score: number; lovable_score: number; final_score: number | null; created_at: string }, teamId: string): SheetCell[] {
  if (evaluation.final_score === null) throw new Error("Nota final não registrada");
  return [evaluation.judge_name, teamId, evaluation.team_name, evaluation.thematic_score, evaluation.technology_score, evaluation.feasibility_score, evaluation.lovable_score, evaluation.final_score, sheetDate(evaluation.created_at), evaluation.id];
}

// Check provider state before append, including after an uncertain delivery.
// No automatic write retries: the visible retry checks the sheet again first.
export async function appendSheetRow(sheetId: string, range: string, row: SheetCell[], identityColumns: number[]) {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const sheetKey = process.env["GOOGLE_SHEETS_API_KEY"];
  if (!lovableKey || !sheetKey) {
    console.error("Google Sheets: conexão não disponível no servidor");
    return { ok: false, error: "A conexão com o Google Sheets não está disponível." };
  }
  const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": sheetKey, "Content-Type": "application/json" };
  const url = `${GATEWAY_URL}/spreadsheets/${sheetId}/values/${range}`;
  try {
    const existing = await fetch(`${url}?valueRenderOption=UNFORMATTED_VALUE`, { headers });
    if (!existing.ok) return await providerFailure(existing);
    const body = await existing.json() as { values?: SheetCell[][] };
    if (body.values?.some((cells) => identityColumns.every((index) => String(cells[index] ?? "") === String(row[index] ?? "")))) return { ok: true };
    const result = await fetch(`${url}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: "POST", headers, body: JSON.stringify({ values: [row] }),
    });
    if (!result.ok) return await providerFailure(result);
    return { ok: true };
  } catch {
    console.error("Google Sheets: envio sem confirmação; verificar a planilha antes de reenviar");
    return { ok: false, error: "O Google Sheets não confirmou o envio. Você pode tentar novamente sem salvar o cadastro ou a nota outra vez." };
  }
}
async function providerFailure(response: Response) {
  const details = await response.text();
  console.error(`Google Sheets [${response.status}]: ${details}`);
  return { ok: false, status: response.status, error: `O Google Sheets não confirmou o envio (código ${response.status}). Tente novamente mais tarde.` };
}