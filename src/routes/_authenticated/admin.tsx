import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAccountDestination } from "@/lib/account-access";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    if (await getAccountDestination() === "/jurados") throw redirect({ to: "/jurados", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Administração · Ideathon DevConverge LATAM Her" },
      { name: "description", content: "Área restrita da organização do Ideathon." },
      { property: "og:title", content: "Administração · Ideathon" },
      { property: "og:description", content: "Área restrita da organização do Ideathon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

type Member = { name: string; email: string; phone: string };
const fmt = (d: string) => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
const removedSchema = z.array(z.object({ nome: z.string(), time: z.string(), horario: z.string() }));
const removedMembers = (value: unknown) => {
  const parsed = removedSchema.safeParse(value);
  return parsed.success ? parsed.data : [];
};

function Admin() {
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [teams, setTeams] = useState<Tables<"teams">[]>([]);
  const [hist, setHist] = useState<Tables<"team_history">[]>([]);
  const [subs, setSubs] = useState<Tables<"submissions">[]>([]);
  const [emails, setEmails] = useState<Tables<"admin_emails">[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [judges, setJudges] = useState<Tables<"judge_emails">[]>([]);
  const [newJudge, setNewJudge] = useState("");

  async function load() {
    const { data: ok } = await supabase.rpc("is_admin");
    setAllowed(!!ok);
    if (!ok) return;
    const [t, h, s, e, j] = await Promise.all([
      supabase.from("teams").select("*").order("created_at"),
      supabase.from("team_history").select("*").order("created_at", { ascending: false }),
      supabase.from("submissions").select("*").order("created_at"),
      supabase.from("admin_emails").select("*").order("email"),
      supabase.from("judge_emails").select("*").order("email"),
    ]);
    if (t.error || h.error || s.error || e.error || j.error) { toast.error("Não foi possível carregar todos os dados. Tente novamente."); return; }
    setTeams(t.data ?? []); setHist(h.data ?? []); setSubs(s.data ?? []); setEmails(e.data ?? []);
    setJudges(j.data ?? []);
  }
  useEffect(() => { load(); }, []);

  async function addEmail(): Promise<void> {
    const email = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error("E-mail inválido"); return; }
    const { error } = await supabase.from("admin_emails").insert({ email });
    if (error) { toast.error(error.message); return; }
    setNewEmail(""); toast.success("Acesso liberado"); load();
  }
  async function removeEmail(email: string): Promise<void> {
    if (emails.length <= 1) { toast.error("Mantenha ao menos um administrador"); return; }
    const { error } = await supabase.from("admin_emails").delete().eq("email", email);
    if (error) { toast.error(error.message); return; }
    load();
  }
  async function addJudge(): Promise<void> {
    const email = newJudge.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error("E-mail inválido"); return; }
    const { error } = await supabase.from("judge_emails").insert({ email });
    if (error) { toast.error("Não foi possível liberar esse jurado. Confira se o e-mail já está na lista."); return; }
    setNewJudge(""); toast.success("Acesso de jurado liberado"); load();
  }
  async function removeJudge(email: string): Promise<void> {
    const { error } = await supabase.from("judge_emails").delete().eq("email", email);
    if (error) { toast.error("Não foi possível remover o acesso de jurado."); return; }
    load();
  }

  if (allowed === null) return <p className="p-10">Carregando…</p>;
  if (!allowed) return (
    <div className="p-10 text-center space-y-4">
      <h1 className="text-2xl">Acesso restrito</h1>
      <p className="text-muted-foreground">Seu e-mail não tem permissão para a área administrativa.</p>
      <Link to="/painel" className="underline">Voltar ao painel</Link>
    </div>
  );

  const members = (m: unknown) => (m as Member[]).map((x) => `${x.name} (${x.email}, ${x.phone})`).join("; ");

  return (
    <div className="min-h-screen">
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-6xl px-6 py-6 font-display text-lg">Ideathon <span className="text-primary">Admin</span></div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Tabs defaultValue="times">
          <TabsList className="h-auto flex-wrap">
            <TabsTrigger value="times">Times ({teams.length})</TabsTrigger>
            <TabsTrigger value="hist">Alterações ({hist.length})</TabsTrigger>
            <TabsTrigger value="subs">Submissões ({subs.length})</TabsTrigger>
            <TabsTrigger value="acesso">Acesso</TabsTrigger>
            <TabsTrigger value="jurados">Jurados ({judges.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="times" className="space-y-3 mt-6">
            {teams.map((t) => (
              <div key={t.id} className="rounded-xl border bg-card p-4">
                <h3 className="text-lg">{t.name}</h3>
                <p className="text-sm">{members(t.members)}</p>
                <p className="text-xs text-muted-foreground">Atualizado em {fmt(t.updated_at)} · Consentimento: {t.consent ? "sim" : "não"}</p>
              </div>
            ))}
          </TabsContent>
          <TabsContent value="hist" className="space-y-3 mt-6">
            {hist.map((h) => (
              <div key={h.id} className="rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">{fmt(h.created_at)} · {h.action}</p>
                <h3 className="text-lg">{h.name}</h3>
                <p className="text-sm">{members(h.members)}</p>
                {removedMembers(h.removed_members).length > 0 && <div className="mt-4 border-t pt-3">
                  <h4 className="font-semibold text-sm">Integrantes excluídos</h4>
                  <ul className="mt-2 space-y-2 text-sm">{removedMembers(h.removed_members).map((person, i) => <li key={i}>{person.nome} · Time: {person.time} · Excluído em {fmt(person.horario)}</li>)}</ul>
                </div>}
              </div>
            ))}
          </TabsContent>
          <TabsContent value="subs" className="space-y-3 mt-6">
            {subs.map((s) => (
              <div key={s.id} className="rounded-xl border bg-card p-4">
                <h3 className="text-lg">{s.team_name}</h3>
                <p className="text-sm mt-2">Líder do time: {s.leader_name || "Não informado"}</p>
                <a href={s.lovable_link} target="_blank" rel="noreferrer" className="text-sm underline break-all">{s.lovable_link}</a>
                <p className="text-sm whitespace-pre-wrap mt-2">{s.summary}</p>
                <p className="text-xs text-muted-foreground">Enviado em {fmt(s.updated_at)}</p>
              </div>
            ))}
          </TabsContent>
          <TabsContent value="acesso" className="mt-6 space-y-4">
            <p className="text-sm text-muted-foreground">Só e-mails desta lista (e já confirmados) acessam a área administrativa.</p>
            <div className="flex gap-2 max-w-md">
              <Input type="email" placeholder="email@exemplo.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
              <Button onClick={addEmail}>Liberar</Button>
            </div>
            {emails.map((e) => (
              <div key={e.email} className="flex items-center justify-between max-w-md rounded-lg border p-3">
                <span>{e.email}</span>
                <Button variant="ghost" size="sm" onClick={() => removeEmail(e.email)}><Trash2 /></Button>
              </div>
            ))}
          </TabsContent>
          <TabsContent value="jurados" className="mt-6 space-y-4">
            <h2 className="text-2xl">Acesso dos jurados</h2>
            <p className="text-sm text-muted-foreground">Jurados precisam criar uma conta e confirmar o e-mail desta lista. O acesso permite consultar nome do time, resumo e link Lovable, sem dados de contato dos integrantes. Contas identificadas como “Somente jurado” não acessam o painel de participante.</p>
            <div className="flex gap-2 max-w-md">
              <Input type="email" aria-label="E-mail do jurado" placeholder="email@exemplo.com" value={newJudge} onChange={(e) => setNewJudge(e.target.value)} />
              <Button onClick={addJudge}>Liberar jurado</Button>
            </div>
            {judges.map((judge) => <div key={judge.email} className="flex items-center justify-between gap-3 max-w-md rounded-lg border p-3">
              <span className="min-w-0 break-all">{judge.email}{judge.jury_only && <span className="block text-xs text-muted-foreground">Somente jurado</span>}</span>
              <Button variant="ghost" size="sm" aria-label={`Remover jurado ${judge.email}`} onClick={() => removeJudge(judge.email)}><Trash2 /></Button>
            </div>)}
            <Link to="/jurados" className="inline-block underline">Abrir área dos jurados</Link>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
