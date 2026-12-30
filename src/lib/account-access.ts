import { supabase } from "@/integrations/supabase/client";

export const accountDestination = (juryOnly: boolean) => juryOnly ? "/jurados" as const : "/painel" as const;

export async function getAccountDestination() {
  const { data, error } = await supabase.rpc("is_jury_only");
  if (error || typeof data !== "boolean") throw new Error("Não foi possível verificar seu acesso. Tente novamente.");
  return accountDestination(data);
}