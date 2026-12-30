import { afterEach, describe, expect, it, vi } from "vitest";
import { appendSheetRow, jurySheetRow, teamSheetRow } from "@/lib/sheets.server";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });
describe("Envio às planilhas", () => {
  it("separa nome, email e telefone de quatro integrantes e usa a atualização salva", () => {
    const row = teamSheetRow({ id: "time-id", name: "Time", members: [{ name: "Pessoa", email: "p@example.com", phone: "11999999999" }], updated_at: "2026-12-10T23:57:41Z" }, "cadastro");
    expect(row).toEqual(["cadastro", "Time", "Pessoa", "p@example.com", "11999999999", "", "", "", "", "", "", "", "", "", "10/12/2026, 20:57:41", "time-id"]);
  });
  it("envia o ID real do time, quatro notas e a nota final já calculada no banco", () => {
    expect(jurySheetRow({ id: "evaluation-id", judge_name: "Jurada", team_name: "Time", thematic_score: 8, technology_score: 6, feasibility_score: 9, lovable_score: 10, final_score: 7.9, created_at: "2026-12-10T23:00:00Z" }, "team-id"))
      .toEqual(["Jurada", "team-id", "Time", 8, 6, 9, 10, 7.9, "10/12/2026, 20:00:00", "evaluation-id"]);
  });
  it("não reenvia uma avaliação já recebida, mesmo após entrega incerta", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only"); vi.stubEnv("GOOGLE_SHEETS_API_KEY", "test-only");
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ values: [["Jurada", "team-id", "Time", 8, 6, 9, 10, 7.9, "date", "evaluation-id"]] }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await appendSheetRow("sheet", "'Página1'!A:J", ["Jurada", "team-id", "Time", 8, 6, 9, 10, 7.9, "date", "evaluation-id"], [9])).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("aguarda o append e usa RAW para não executar nomes como fórmulas", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only"); vi.stubEnv("GOOGLE_SHEETS_API_KEY", "test-only");
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({})).mockResolvedValueOnce(Response.json({ updates: {} }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await appendSheetRow("sheet", "'Página1'!A:P", ["cadastro", "=Nome"], [1])).toEqual({ ok: true });
    expect(fetchMock.mock.calls[1]?.[0]).toContain("valueInputOption=RAW");
    expect(JSON.parse(fetchMock.mock.calls[1]?.[1].body)).toEqual({ values: [["cadastro", "=Nome"]] });
  });
  it("preserva falhas do provedor e não tenta escrita quando a leitura falha", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only"); vi.stubEnv("GOOGLE_SHEETS_API_KEY", "test-only");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValue(new Response("quota", { status: 429 })); vi.stubGlobal("fetch", fetchMock);
    expect(await appendSheetRow("sheet", "'Página1'!A:J", ["id"], [0])).toMatchObject({ ok: false, status: 429 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("informa envio sem confirmação sem perder o registro salvo", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test-only"); vi.stubEnv("GOOGLE_SHEETS_API_KEY", "test-only");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({})).mockRejectedValueOnce(new Error("network")); vi.stubGlobal("fetch", fetchMock);
    expect(await appendSheetRow("sheet", "'Página1'!A:J", ["id"], [0])).toMatchObject({ ok: false });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});