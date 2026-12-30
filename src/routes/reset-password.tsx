import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { RECOVERY_MARKER, saveRecoveredPassword } from "@/lib/password-recovery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Nova senha · Ideathon DevConverge LATAM Her" },
    { name: "description", content: "Cadastre uma nova senha para sua conta do Ideathon." },
    { property: "og:title", content: "Nova senha · Ideathon DevConverge LATAM Her" },
    { property: "og:description", content: "Recuperação segura do acesso ao Ideathon." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const recoveryLink = hash.get("type") === "recovery";
    if (recoveryLink) sessionStorage.setItem(RECOVERY_MARKER, "true");
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setReady(!error && !!data.user && sessionStorage.getItem(RECOVERY_MARKER) === "true");
      setChecking(false);
    });
    return () => { active = false; };
  }, []);

  async function submit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    try {
      await saveRecoveredPassword(password, confirmation);
      sessionStorage.removeItem(RECOVERY_MARKER);
      setSaved(true);
      await supabase.auth.signOut();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar a senha. Solicite um novo link.");
    } finally { setBusy(false); }
  }

  return (
    <main className="min-h-screen grid place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md rounded-lg bg-card p-8">
        <h1 className="text-3xl">Cadastre nova senha</h1>
        {checking ? <p className="mt-6">Verificando o link…</p> : saved ? (
          <div className="mt-6 space-y-4"><p>Senha alterada com sucesso.</p><Button asChild><Link to="/auth">Entrar com a nova senha</Link></Button></div>
        ) : ready ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><Label htmlFor="new-password">Nova senha (6 a 15 letras e/ou números)</Label><Input id="new-password" type="password" autoComplete="new-password" maxLength={15} required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div><Label htmlFor="confirm-password">Confirme a nova senha</Label><Input id="confirm-password" type="password" autoComplete="new-password" maxLength={15} required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} /></div>
            <Button className="w-full" disabled={busy}>{busy ? "Salvando…" : "Salvar nova senha"}</Button>
          </form>
        ) : (
          <div className="mt-6 space-y-4"><p>Link inválido ou expirado. Solicite um novo e-mail em “Esqueci minha senha”.</p><Button asChild variant="outline"><Link to="/auth">Voltar ao acesso</Link></Button></div>
        )}
      </div>
    </main>
  );
}