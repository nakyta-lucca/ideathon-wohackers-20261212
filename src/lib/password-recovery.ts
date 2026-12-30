import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { isValidPassword } from "@/lib/deadline";

export const RECOVERY_MARKER = "ideathon-password-recovery";

export async function requestPasswordReset(email: string, origin: string): Promise<void> {
  const address = z.string().trim().email("Informe um e-mail válido").max(255).parse(email);
  const { error } = await supabase.auth.resetPasswordForEmail(address, {
    redirectTo: `${origin}/reset-password`,
  });
  if (error) throw error;
}

export async function saveRecoveredPassword(password: string, confirmation: string): Promise<void> {
  if (!isValidPassword(password)) throw new Error("A senha deve ter de 6 a 15 letras e/ou números.");
  if (password !== confirmation) throw new Error("As senhas não coincidem.");
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) throw new Error("O link expirou. Solicite um novo e-mail de recuperação.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}