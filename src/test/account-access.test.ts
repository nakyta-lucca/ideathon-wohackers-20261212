import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));
import { supabase } from "@/integrations/supabase/client";
import { accountDestination, getAccountDestination } from "@/lib/account-access";
afterEach(() => vi.resetAllMocks());
describe("Contas somente juradas", () => {
  it("direciona contas exclusivas à área dos jurados", () => expect(accountDestination(true)).toBe("/jurados"));
  it("mantém o painel de participante para as outras contas", () => expect(accountDestination(false)).toBe("/painel"));
  it("usa a permissão confirmada pelo servidor", async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: true, error: null } as never);
    expect(await getAccountDestination()).toBe("/jurados");
    expect(supabase.rpc).toHaveBeenCalledWith("is_jury_only");
  });
  it("não libera o painel quando a verificação falha", async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: { message: "failure" } } as never);
    await expect(getAccountDestination()).rejects.toThrow("Não foi possível verificar seu acesso");
  });
});