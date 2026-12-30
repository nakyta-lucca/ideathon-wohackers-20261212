import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({
  resetPasswordForEmail: vi.fn(),
  getUser: vi.fn(),
  updateUser: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));

import { requestPasswordReset, saveRecoveredPassword } from "@/lib/password-recovery";

describe("Recuperação de senha", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    auth.getUser.mockResolvedValue({ data: { user: { id: "owner" } }, error: null });
    auth.updateUser.mockResolvedValue({ error: null });
  });

  it("envia o link para cadastrar nova senha na mesma plataforma", async () => {
    await requestPasswordReset(" participante@example.com ", "https://evento.example.com");
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("participante@example.com", {
      redirectTo: "https://evento.example.com/reset-password",
    });
  });

  it("não envia recuperação para um e-mail inválido", async () => {
    await expect(requestPasswordReset("invalido", "https://evento.example.com")).rejects.toThrow();
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("aceita nova senha de 6 a 15 letras e números sem senha antiga", async () => {
    await saveRecoveredPassword("Nova123", "Nova123");
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "Nova123" });
  });

  it("não altera a senha se a confirmação difere", async () => {
    await expect(saveRecoveredPassword("Nova123", "Outra123")).rejects.toThrow("As senhas não coincidem");
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("não altera uma senha fora da regra do evento", async () => {
    await expect(saveRecoveredPassword("abc12", "abc12")).rejects.toThrow();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("exige uma conta validada antes de alterar a senha", async () => {
    auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(saveRecoveredPassword("Nova123", "Nova123")).rejects.toThrow("O link expirou");
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});