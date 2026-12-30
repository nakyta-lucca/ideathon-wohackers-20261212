import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/password-recovery";
import { getAccountDestination } from "@/lib/account-access";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar · Ideathon DevConverge LATAM Her" },
      { name: "description", content: "Crie ou acesse seu login para cadastrar seu time no Ideathon." },
      { property: "og:title", content: "Entrar · Ideathon DevConverge LATAM Her" },
      { property: "og:description", content: "Crie ou acesse seu login do Ideathon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Informe um e-mail válido").max(255),
  password: z.string().regex(/^[A-Za-z0-9]{6,15}$/, "A senha deve ter de 6 a 15 caracteres, com letras e/ou números (sem espaços ou símbolos)"),
});

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "recovery">("login");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const destination = await getAccountDestination();
        if (active) await nav({ to: destination, replace: true });
      }
    }).catch(() => { if (active) fail("Não foi possível verificar seu acesso. Tente novamente."); });
    return () => { active = false; };
  }, [nav]);

  async function submit(e: React.FormEvent): Promise<void> {
    e.preventDefault();
    if (mode === "recovery") {
      setBusy(true);
      try {
        await requestPasswordReset(email, window.location.origin);
        setSent(true);
      } catch (error) {
        fail(error instanceof Error ? error.message : "Não foi possível enviar o e-mail. Tente novamente.");
      } finally { setBusy(false); }
      return;
    }
    const r = schema.safeParse({ email, password });
    if (!r.success) return fail(r.error.issues[0]?.message);
    if (mode === "signup" && (!displayName.trim() || displayName.trim().length > 100)) return fail("Informe seu nome (até 100 caracteres).");
    setBusy(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ ...r.data, options: { emailRedirectTo: window.location.origin, data: { display_name: displayName.trim() } } });
      setBusy(false);
      if (error) return fail(error.message);
      setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword(r.data);
      setBusy(false);
      if (error) return fail("E-mail ou senha incorretos, ou e-mail ainda não confirmado.");
      try { await nav({ to: await getAccountDestination(), replace: true }); }
      catch { fail("Não foi possível verificar seu acesso. Tente novamente."); }
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-ink px-4">
      <div className="w-full max-w-md rounded-2xl bg-card p-8 shadow-xl">
        <h1 className="text-3xl">{mode === "login" ? "Acesse seu login" : mode === "signup" ? "Crie seu login" : "Recupere sua senha"}</h1>
        {sent ? (
          mode === "recovery" ? <p className="mt-6">Se houver uma conta com <b>{email}</b>, você receberá um link para cadastrar nova senha. Confira também a pasta de spam.</p> : <p className="mt-6">Enviamos um link de confirmação para <b>{email}</b>. Confirme seu e-mail e depois entre com sua senha.</p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === "signup" && <div><Label htmlFor="display-name">Nome completo</Label><Input id="display-name" autoComplete="name" required maxLength={100} value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></div>}
            <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            {mode !== "recovery" && <div><Label htmlFor="pw">Senha (6 a 15 letras e/ou números)</Label><Input id="pw" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} maxLength={15} value={password} onChange={(e) => setPassword(e.target.value.replace(/[^A-Za-z0-9]/g, ""))} /></div>}
            <Button className="w-full" disabled={busy}>{busy ? "Aguarde…" : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar e-mail de recuperação"}</Button>
          </form>
        )}
        <div className="mt-4 flex flex-col items-start gap-2">
        {mode !== "recovery" && <Button variant="link" className="h-auto px-0" disabled={busy} onClick={() => { setMode("recovery"); setSent(false); setPassword(""); }}>Esqueci minha senha</Button>}
        <Button variant="link" className="h-auto whitespace-normal px-0 text-left" disabled={busy} onClick={() => { setMode(mode === "login" ? "signup" : "login"); setSent(false); setPassword(""); }}>
          {mode === "login" ? "Ainda não tem conta? Crie seu login" : "Já tem conta? Entrar"}
        </Button>
        </div>
      </div>
    </div>
  );
}
function fail(m?: string): void { toast.error(m); }
