import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isLocked, isTeamLocked, MAX_MEMBERS } from "@/lib/deadline";
import { submissionSchema } from "@/lib/submission";
import { useServerFn } from "@tanstack/react-start";
import { syncTeamToSheet } from "@/lib/team-sheet.functions";
import { getAccountDestination } from "@/lib/account-access";

export const Route = createFileRoute("/_authenticated/painel")({
  beforeLoad: async () => {
    if (await getAccountDestination() === "/jurados") throw redirect({ to: "/jurados", replace: true });
  },
  head: () => ({
    meta: [
      { title: "Meu time · Ideathon DevConverge LATAM Her" },
      { name: "description", content: "Cadastre e altere seu time e envie sua proposta." },
      { property: "og:title", content: "Meu time · Ideathon" },
      { property: "og:description", content: "Painel do time no Ideathon DevConverge LATAM Her." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Painel,
});

type Member = { name: string; email: string; phone: string };
const empty: Member = { name: "", email: "", phone: "" };
const memberSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome de cada integrante").max(100),
  email: z.string().trim().email("E-mail de integrante inválido").max(255),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, "WhatsApp inválido (inclua DDD)"),
});

function Painel() {
  const syncSheet = useServerFn(syncTeamToSheet);
  const nav = useNavigate();
  const qc = useQueryClient();
  const locked = isLocked();
  const teamLocked = isTeamLocked();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sheetPending, setSheetPending] = useState<"cadastro" | "alteração" | null>(null);
  const [sheetSending, setSheetSending] = useState(false);
  const [hasTeam, setHasTeam] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState<Member[]>([{ ...empty }]);
  const [consent, setConsent] = useState(false);
  const [terms, setTerms] = useState(false);
  const [link, setLink] = useState("");
  const [summary, setSummary] = useState("");
  const [leaderName, setLeaderName] = useState("");
  const [hasSub, setHasSub] = useState(false);
  const [tab, setTab] = useState("cadastro");

  async function load() {
    setLoading(true); setLoadError(false);
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw new Error("Sessão inválida");
      const [teamResult, subResult] = await Promise.all([
        supabase.from("teams").select("*").eq("owner_id", data.user.id).maybeSingle(),
        supabase.from("submissions").select("*").eq("owner_id", data.user.id).maybeSingle(),
      ]);
      if (teamResult.error || subResult.error) throw new Error("Não foi possível carregar os dados");
      const t = teamResult.data;
      const s = subResult.data;
      setHasTeam(!!t); setHasSub(!!s);
      if (t) {
        setTeamName(t.name); setConsent(t.consent);
        setMembers((t.members as Member[]).length ? (t.members as Member[]) : [{ ...empty }]);
      }
      if (s) { setLink(s.lovable_link); setSummary(s.summary); setLeaderName(s.leader_name); }
    } catch {
      setLoadError(true);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function saveTeam(): Promise<void> {
    if (saving || loadError) return;
    if (isTeamLocked()) return fail("Prazo de cadastro e alterações de times encerrado.");
    if (!teamName.trim()) return fail("Informe o nome do time");
    for (const m of members) {
      const r = memberSchema.safeParse(m);
      if (!r.success) return fail(r.error.issues[0]?.message);
    }
    if (!terms) return fail("Marque \"Li e concordo com os Termos do Edital\" antes de salvar o cadastro");
    if (!consent) return fail("É necessário aceitar o envio de dados");
    const payload = { name: teamName.trim(), members: members.map((m) => memberSchema.parse(m)), consent, terms_accepted: true };
    setSaving(true);
    try {
      const { data: u, error: authError } = await supabase.auth.getUser();
      if (authError || !u.user) return fail("Sua sessão expirou. Entre novamente.");
      const { error } = hasTeam
        ? await supabase.from("teams").update(payload).eq("owner_id", u.user.id)
        : await supabase.from("teams").insert(payload);
      if (error) return fail(error.message);
      const action = hasTeam ? "alteração" : "cadastro";
      toast.success(hasTeam ? "Alteração do time salva!" : "Time cadastrado!");
      setHasTeam(true);
      setTerms(false);
      await sendSheet(action);
    } catch { fail("Não foi possível salvar o time. Tente novamente."); }
    finally { setSaving(false); }
  }

  async function sendSheet(action: "cadastro" | "alteração") {
    setSheetSending(true);
    setSheetPending(action);
    try {
      const result = await syncSheet({ data: { action } });
      if (result.ok) { setSheetPending(null); toast.success("Dados do time enviados à planilha!"); }
      else toast.warning(`Seu time está salvo. ${result.error}`);
    } catch { toast.warning("Seu time está salvo, mas o envio à planilha não foi confirmado. Tente reenviar abaixo."); }
    finally { setSheetSending(false); }
  }

  async function saveSub(): Promise<void> {
    if (saving || loadError) return;
    if (isLocked()) return fail("Prazo de envio e edição da proposta encerrado.");
    const result = submissionSchema.safeParse({ team_name: teamName, leader_name: leaderName, lovable_link: link, summary });
    if (!result.success) return fail(result.error.issues[0]?.message);
    setSaving(true);
    try {
      const { data: u, error: authError } = await supabase.auth.getUser();
      if (authError || !u.user) return fail("Sua sessão expirou. Entre novamente.");
      const { error } = hasSub
        ? await supabase.from("submissions").update(result.data).eq("owner_id", u.user.id)
        : await supabase.from("submissions").insert(result.data);
      if (error) return fail(error.message);
      setHasSub(true); toast.success(hasSub ? "Alteração da proposta salva!" : "Proposta enviada!");
    } catch { fail(hasSub ? "Não foi possível alterar a proposta. Tente novamente." : "Não foi possível enviar a proposta. Tente novamente."); }
    finally { setSaving(false); }
  }

  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  const update = (i: number, k: keyof Member, v: string) =>
    setMembers((ms) => ms.map((m, j) => (j === i ? { ...m, [k]: v } : m)));

  const teamForm = (
    <div className="space-y-6">
      <div><Label htmlFor="team-name">Nome do time</Label><Input id="team-name" value={teamName} maxLength={80} onChange={(e) => setTeamName(e.target.value)} disabled={teamLocked || saving} /></div>
      {members.map((m, i) => (
        <div key={i} className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg">Integrante {i + 1}</h3>
            {members.length > 1 && !teamLocked && (
              <Button variant="ghost" size="sm" onClick={() => setMembers(members.filter((_, j) => j !== i))}><Trash2 /> Excluir</Button>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div><Label htmlFor={`member-${i}-name`}>Nome completo</Label><Input id={`member-${i}-name`} value={m.name} maxLength={100} onChange={(e) => update(i, "name", e.target.value)} disabled={teamLocked || saving} /></div>
            <div><Label htmlFor={`member-${i}-email`}>E-mail de contato</Label><Input id={`member-${i}-email`} type="email" value={m.email} onChange={(e) => update(i, "email", e.target.value)} disabled={teamLocked || saving} /></div>
            <div><Label htmlFor={`member-${i}-phone`}>WhatsApp</Label><Input id={`member-${i}-phone`} placeholder="(11) 99999-9999" value={m.phone} onChange={(e) => update(i, "phone", e.target.value)} disabled={teamLocked || saving} /></div>
          </div>
        </div>
      ))}
      {members.length < MAX_MEMBERS && !teamLocked && (
        <Button variant="outline" onClick={() => setMembers([...members, { ...empty }])}><Plus /> Adicionar integrante ({members.length}/{MAX_MEMBERS})</Button>
      )}
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={consent} onCheckedChange={(v) => setConsent(v === true)} disabled={teamLocked || saving} />
        Aceito o envio dos meus dados para a gestão das comunidades da WoHackers e do DevConverge.
      </label>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} disabled={teamLocked || saving} />
        Li e concordo com os Termos do Edital do Ideathon DevConverge LATAM Her de 12/12/2026.
      </label>
      <Button size="lg" onClick={saveTeam} disabled={teamLocked || saving}>{saving ? "Salvando…" : hasTeam ? "Salvar alteração do time" : "Cadastrar time"}</Button>
      {sheetPending && <div role="status" className="rounded-lg border p-4 space-y-3"><p>O time está salvo. O envio à planilha {sheetSending ? "está em andamento." : "não foi confirmado."}</p><Button variant="outline" disabled={sheetSending || saving} onClick={() => sendSheet(sheetPending)}>{sheetSending ? "Enviando…" : "Reenviar time à planilha"}</Button></div>}
      {hasTeam && !sheetPending && <div className="space-y-3"><p className="text-sm text-muted-foreground">Confirme o envio dos dados já salvos à planilha, sem alterar o cadastro.</p><Button variant="outline" disabled={sheetSending || saving} onClick={() => sendSheet("alteração")}>Confirmar envio do time à planilha</Button></div>}
    </div>
  );

  return (
    <div className="min-h-screen">
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-4xl px-6 py-6 flex items-center justify-between">
          <span className="font-display text-lg">Ideathon <span className="text-primary">LATAM Her</span></span>
          <Button variant="secondary" size="sm" onClick={signOut}>Sair</Button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className={`rounded-lg px-4 py-3 text-sm ${locked ? "bg-destructive text-destructive-foreground" : "bg-accent text-accent-foreground"}`}>
          {locked ? "Prazo encerrado: alterações e submissões não são mais permitidas." : teamLocked ? "Prazo de cadastro e alterações de times encerrado. O envio ou a alteração da proposta deve ser salvo até às 15h25 de 12/12/2026." : "Cadastro de times e integrantes até às 13h do dia 12/12/2026 e envio ou alteração de projetos até às 15h25 do dia 12/12/2026."}
        </div>
        {loading ? <p className="mt-10">Carregando…</p> : loadError ? (
          <div className="mt-8 space-y-4" role="alert"><p>Não foi possível carregar seu time e sua proposta. Tente novamente.</p><Button onClick={load}>Tentar novamente</Button></div>
        ) : (
          <Tabs value={tab} onValueChange={setTab} className="mt-8">
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="cadastro">Cadastro e alterações de time</TabsTrigger>
              <TabsTrigger value="submissao">Submissão de proposta</TabsTrigger>
            </TabsList>
            <TabsContent value="cadastro" className="mt-6">
              <p className="mb-6 text-muted-foreground">Inclua ou exclua integrantes e altere o nome do time até às 13h de 12/12/2026. O envio ou a alteração da proposta deve ser salvo até às 15h25 de 12/12/2026.</p>
              <p className="mb-6"><a href="https://docs.google.com/document/d/1I3KqDOykTPK4-_zui8VcCLAY9lrOlysU/edit" target="_blank" rel="noopener noreferrer" className="underline text-primary">Acessar o edital do Ideathon</a></p>
              {hasTeam && <p className="mb-6 text-muted-foreground">Seu time já está cadastrado. Você pode editar os dados abaixo; salvar atualiza o mesmo time.</p>}
              {teamForm}
            </TabsContent>
            <TabsContent value="submissao" className="mt-6 space-y-5">
              <div><Label htmlFor="proposal-team-name">Nome do time</Label><Input id="proposal-team-name" value={teamName} onChange={(e) => setTeamName(e.target.value)} disabled={locked || hasTeam || hasSub || saving} className={hasSub && locked ? "text-primary" : undefined} /></div>
              <div><Label htmlFor="leader-name">Nome completo do líder do time</Label><Input id="leader-name" maxLength={100} autoComplete="name" value={leaderName} readOnly={hasSub && locked} className={hasSub && locked ? "text-primary" : undefined} onChange={(e) => setLeaderName(e.target.value)} disabled={locked || saving} /></div>
              <div><Label htmlFor="lovable-link">Link da Lovable (visível para qualquer pessoa)</Label><Input id="lovable-link" placeholder="https://seu-projeto.lovable.app" value={link} readOnly={hasSub && locked} className={hasSub && locked ? "text-primary" : undefined} onChange={(e) => setLink(e.target.value)} disabled={locked || saving} /></div>
              <div><Label htmlFor="proposal-summary">Descritivo resumo da solução</Label><Textarea id="proposal-summary" rows={8} maxLength={1000} aria-describedby="summary-limit" value={summary} readOnly={hasSub && locked} className={hasSub && locked ? "text-primary" : undefined} onChange={(e) => setSummary(e.target.value)} disabled={locked || saving} /><p id="summary-limit" className="mt-2 text-sm text-muted-foreground">Máximo de 1.000 caracteres · {summary.length}/1.000</p></div>
              {hasSub && locked ? <p role="status" className="rounded-lg bg-accent px-4 py-3 font-medium text-accent-foreground">Parabéns! Submissão efetuada. Não é possível alterar.</p>
                : <>
                  {hasSub && <p role="status" className="rounded-lg bg-accent px-4 py-3 text-accent-foreground">Sua proposta foi enviada. Você pode alterá-la até às 15h25.</p>}
                  <Button size="lg" onClick={saveSub} disabled={locked || saving}>{saving ? "Salvando…" : hasSub ? "Salvar alteração da proposta" : "Enviar submissão"}</Button>
                </>}
            </TabsContent>
          </Tabs>
        )}
        <Link to="/jurados" className="mt-8 inline-block text-sm underline">Área dos jurados</Link>
      </main>
    </div>
  );
}
function fail(m?: string): void { toast.error(m); }
