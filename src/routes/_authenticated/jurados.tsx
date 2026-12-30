import { createFileRoute, getRouteApi, Link, useRouter, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowUpRight, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { juryOptions, registerJudgeName, saveJuryEvaluation } from "@/lib/jury";
import { calculateJuryScore, juryCriteria, juryEvaluationSchema, juryScoresSchema } from "@/lib/jury-scoring";
import type { Tables } from "@/integrations/supabase/types";
import { useServerFn } from "@tanstack/react-start";
import { syncJuryToSheet } from "@/lib/jury-sheet.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/jurados")({
  validateSearch: (search: Record<string, unknown>): { proposta?: string } => typeof search["proposta"] === "string" ? { proposta: search["proposta"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(juryOptions(context.user.id)),
  head: () => ({ meta: [
    { title: "Jurados · Ideathon DevConverge LATAM Her" },
    { name: "description", content: "Equipes e avaliações por estrelas dos jurados do Ideathon." },
    { property: "og:title", content: "Jurados · Ideathon" },
    { property: "og:description", content: "Consulta e avaliação definitiva de cada proposta." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  pendingComponent: () => <p className="p-10">Carregando propostas…</p>,
  errorComponent: JuryError,
  notFoundComponent: () => <p className="p-10">Página não encontrada.</p>,
  component: Jury,
});

const formatScore = (value: number | null) => value?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "—";

const scoringGuides = [
  { title: "Alinhamento com a temática", raises: "Viés específico localizado, público afetado, etapa do sistema e relação causal entre solução e problema.", limits: "Discurso genérico sobre combater viés, sem explicar onde ou como." },
  { title: "Uso da tecnologia", raises: "Mecanismo compreensível: entrada, processamento, saída e papel da tecnologia no problema.", limits: "Tecnologia decorativa, promessa sem correspondência no protótipo ou dependência de jargão." },
  { title: "Facilidade de implantação", raises: "Condições de uso real, dependências identificadas e limites de adoção reconhecidos.", limits: "Solução apresentada como universal, sem custo, dados ou infraestrutura plausíveis." },
  { title: "Uso da plataforma Lovable", raises: "Protótipo navegável, fluxo principal funcional e domínio da equipe sobre o que foi construído.", limits: "Tela estática, fluxo quebrado ou equipe que não consegue explicar o protótipo." },
];
const scoreScale = [
  ["1–2", "não responde, resposta genérica ou contraditória."],
  ["3–4", "compreensão parcial, jargão sem explicação."],
  ["5–6", "responde ao ponto, mas superficial."],
  ["7–8", "específica, coerente e com evidência."],
  ["9–10", "mecanismo, evidência, limites e consistência sob aprofundamento."],
] as const;

function ScoringGuide() {
  return <section className="mt-6 rounded-xl border bg-card p-5 sm:p-6" aria-labelledby="scoring-guide-title">
    <h2 id="scoring-guide-title" className="text-xl">Referência de pontuação por critério</h2>
    <div className="mt-5 grid gap-5 md:grid-cols-2">
      {scoringGuides.map((guide) => <div key={guide.title} className="rounded-lg bg-secondary p-4">
        <h3 className="font-semibold">{guide.title}</h3>
        <p className="mt-3 text-sm leading-relaxed"><span className="font-medium">O que eleva a nota:</span> {guide.raises}</p>
        <p className="mt-2 text-sm leading-relaxed"><span className="font-medium">O que limita a nota:</span> {guide.limits}</p>
      </div>)}
    </div>
    <section className="mt-6 border-t pt-5" aria-labelledby="score-scale-title">
      <h3 id="score-scale-title" className="text-lg font-semibold">Escala das Notas</h3>
      <ul className="mt-3 space-y-2">{scoreScale.map(([range, description]) => <li key={range} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 text-sm leading-relaxed"><span className="font-semibold">{range}</span><span>{description}</span></li>)}</ul>
    </section>
  </section>;
}

function JuryError() {
  const router = useRouter();
  return <div className="p-10 space-y-4" role="alert"><p>Não foi possível carregar a área dos jurados.</p><Button onClick={() => router.invalidate()}>Tentar novamente</Button></div>;
}

function Jury() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const route = getRouteApi("/_authenticated/jurados");
  const { user } = route.useRouteContext();
  const { proposta } = route.useSearch();
  const { data } = useSuspenseQuery(juryOptions(user.id));
  async function signOut() {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  if (!data.allowed) return <div className="p-10 text-center space-y-4">
    <h1 className="text-2xl">Acesso restrito aos jurados</h1>
    <p className="text-muted-foreground">Seu e-mail não tem permissão para a área dos jurados. Solicite a liberação à organização.</p>
    <Link to="/painel" className="underline">Voltar ao painel</Link>
  </div>;
  const selected = data.proposals.find((proposal) => proposal.id === proposta);
  return <div className="min-h-screen">
    <header className="bg-ink text-ink-foreground"><div className="mx-auto max-w-5xl px-6 py-6 flex items-center justify-between gap-4"><span className="font-display text-lg">Ideathon <span className="text-primary">Jurados</span></span>{data.juryOnly && <Button variant="secondary" size="sm" onClick={signOut}>Sair</Button>}</div></header>
    <main className="mx-auto max-w-5xl px-6 py-10">
      <JudgeIdentity key={data.judgeName} userId={user.id} name={data.judgeName} suggestedName={data.suggestedName ?? ""} />
      <ScoringGuide />
      {proposta ? <>
        <Link to="/jurados" search={{}} className="mt-8 inline-flex items-center gap-2 text-sm underline"><ArrowLeft className="size-4" />Voltar às equipes</Link>
        {selected ? <article className="mt-6 rounded-xl border bg-card p-5 sm:p-8 min-w-0">
          <p className="text-sm text-muted-foreground">Etapa 2 · Detalhamento da proposta</p>
          <h1 className="mt-2 text-3xl break-words">{selected.team_name}</h1>
          <p className="mt-5 whitespace-pre-wrap break-words">{selected.summary}</p>
          <Button asChild variant="outline" className="mt-5"><a href={selected.lovable_link} target="_blank" rel="noopener noreferrer">Acessar projeto Lovable <ArrowUpRight className="size-4" aria-hidden="true" /></a></Button>
          <EvaluationForm key={selected.id} proposalId={selected.id} userId={user.id} judgeName={data.judgeName} evaluation={data.evaluations.find((evaluation) => evaluation.proposal_id === selected.id) ?? null} />
        </article> : <p className="mt-6" role="alert">Proposta não encontrada. Volte à lista de equipes.</p>}
      </> : <section className="mt-8">
        <p className="text-sm text-muted-foreground">Etapa 1 · Visão geral</p>
        <h1 className="mt-2 text-3xl">Equipes e suas avaliações</h1>
        <p className="mt-3 text-muted-foreground">Selecione uma equipe para ver a proposta e avaliar. A nota exibida é a sua avaliação, não a média de outros jurados.</p>
        <p className="mt-4 text-sm">{data.proposals.length} propostas · {data.evaluations.length} avaliadas por você</p>
        <div className="mt-5 space-y-3">
          {data.proposals.length === 0 && <p className="rounded-xl border bg-card p-6">Nenhuma proposta enviada até o momento.</p>}
          {data.proposals.map((proposal) => {
            const evaluation = data.evaluations.find((item) => item.proposal_id === proposal.id);
            return <Link key={proposal.id} to="/jurados" search={{ proposta: proposal.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border bg-card p-5 focus-visible:outline-2 focus-visible:outline-ring">
              <div className="min-w-0"><h2 className="text-xl break-words">{proposal.team_name}</h2><p className="mt-1 text-sm text-muted-foreground">{evaluation ? "Avaliação salva" : "Ainda não avaliada"}</p></div>
              <div className="flex items-center gap-3"><span className="font-semibold">{evaluation ? `${formatScore(evaluation.final_score)}/10` : "—"}</span><ChevronRight className="size-5 shrink-0" aria-hidden="true" /></div>
            </Link>;
          })}
        </div>
      </section>}
      {!data.juryOnly && <Link to="/painel" className="mt-8 inline-block text-sm underline">Meu painel de participante</Link>}
    </main>
  </div>;
}

function JudgeIdentity({ userId, name, suggestedName }: { userId: string; name: string; suggestedName: string }) {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(suggestedName);
  const [registeredName, setRegisteredName] = useState("");
  const mutation = useMutation({
    mutationFn: registerJudgeName,
    onSuccess: (result) => { setRegisteredName(result.name); toast.success("Nome cadastrado!"); queryClient.invalidateQueries({ queryKey: ["jury-proposals", userId] }); },
    onError: (error) => { toast.error(error.message); queryClient.invalidateQueries({ queryKey: ["jury-proposals", userId] }); },
  });
  if (name || registeredName) return <section className="rounded-xl bg-accent p-5" aria-label="Identificação do jurado"><p className="text-sm">Jurado</p><p className="mt-1 font-semibold text-lg">{name || registeredName}</p><p className="mt-1 text-sm">Nome cadastrado para todas as suas avaliações.</p></section>;
  return <form className="rounded-xl border bg-card p-5 space-y-3" onSubmit={(event) => { event.preventDefault(); if (!mutation.isPending && value.trim()) mutation.mutate(value); }}>
    <h2 className="text-xl">Identificação do jurado</h2>
    <p className="text-sm text-muted-foreground">Cadastre seu nome uma única vez. Ele ficará vinculado ao seu login e será usado em todas as avaliações.</p>
    <Label htmlFor="judge-name">Nome completo do jurado</Label>
    <div className="flex flex-col sm:flex-row gap-3"><Input id="judge-name" value={value} onChange={(event) => setValue(event.target.value)} required maxLength={100} disabled={mutation.isPending} /><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Cadastrando…" : "Cadastrar meu nome"}</Button></div>
  </form>;
}

function Stars({ id, label, value, disabled, onChange }: { id: string; label: string; value: number; disabled: boolean; onChange: (value: number) => void }) {
  return <fieldset disabled={disabled} className="min-w-0">
    <legend className="font-medium leading-relaxed">{label}</legend>
    <div className="mt-3 flex flex-wrap gap-0.5">{Array.from({ length: 10 }, (_, index) => index + 1).map((star) => <label key={star} className="relative flex size-7 sm:size-9 cursor-pointer items-center justify-center rounded-md has-focus-visible:outline-2 has-focus-visible:outline-ring">
      <input type="radio" className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" name={id} aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`} value={star} checked={value === star} onChange={() => onChange(star)} />
      <Star className={`pointer-events-none size-6 sm:size-7 ${star <= value ? "fill-primary text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
    </label>)}</div>
    <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{value > 0 ? `${value}/10 estrelas` : "Selecione de 1 a 10 estrelas"}</p>
  </fieldset>;
}

function EvaluationForm({ proposalId, userId, judgeName, evaluation }: { proposalId: string; userId: string; judgeName: string; evaluation: Tables<"jury_evaluations"> | null }) {
  const queryClient = useQueryClient();
  const syncSheet = useServerFn(syncJuryToSheet);
  const [sheetStatus, setSheetStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  async function sendSheet(evaluationId: string) {
    setSheetStatus("sending");
    try {
      const result = await syncSheet({ data: { evaluationId } });
      setSheetStatus(result.ok ? "sent" : "failed");
      if (!result.ok) toast.warning(`Sua nota está salva definitivamente. ${result.error}`);
    } catch { setSheetStatus("failed"); toast.warning("Sua nota está salva definitivamente, mas o envio à planilha não foi confirmado."); }
  }
  const [scores, setScores] = useState({ thematic_score: 0, technology_score: 0, feasibility_score: 0, lovable_score: 0 });
  const [justification, setJustification] = useState("");
  const [saved, setSaved] = useState<Tables<"jury_evaluations"> | null>(null);
  const mutation = useMutation({
    mutationFn: async (input: unknown) => {
      const result = await saveJuryEvaluation(input);
      setSaved(result);
      await sendSheet(result.id);
      return result;
    },
    onSuccess: (result) => { setSaved(result); toast.success("Nota salva definitivamente!"); queryClient.invalidateQueries({ queryKey: ["jury-proposals", userId] }); },
    onError: (error) => { toast.error(error.message); queryClient.invalidateQueries({ queryKey: ["jury-proposals", userId] }); },
  });
  const recorded = evaluation ?? saved;
  const parsedScores = juryScoresSchema.safeParse(scores);
  const finalScore = parsedScores.success ? formatScore(calculateJuryScore(parsedScores.data)) : "—";
  if (recorded) return <section className="mt-6 border-t pt-6 space-y-4" aria-label="Avaliação salva">
    <h2 className="text-xl">Nota salva definitivamente</h2>
    <ul className="space-y-4">{juryCriteria.map((criterion) => <li key={criterion.key}>
      <p className="font-medium">{criterion.label} <span className="text-sm text-muted-foreground">(peso {criterion.weight}%)</span></p>
      <div className="mt-2 flex flex-wrap items-center gap-0.5" aria-hidden="true">{Array.from({ length: 10 }, (_, index) => <Star key={index} className={`size-5 ${index < recorded[criterion.key] ? "fill-primary text-primary" : "text-muted-foreground"}`} />)}</div>
      <p className="mt-1 text-sm">Nota: {recorded[criterion.key]}/10</p>
    </li>)}</ul>
    <p className="rounded-lg bg-accent p-4 font-semibold">Nota final do jurado: {formatScore(recorded.final_score)}/10</p>
    <div><h3 className="font-medium">Justificativa da nota total</h3><p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-secondary p-4 text-sm leading-relaxed">{recorded.justification ?? "Justificativa não registrada nesta avaliação anterior."}</p></div>
    <p className="text-sm text-muted-foreground">Salva em {new Date(recorded.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} (horário de Brasília). Após salvar a nota, não são permitidas alterações.</p>
    <div role="status" className="space-y-3"><p className="text-sm">{sheetStatus === "sent" ? "Avaliação enviada à planilha." : sheetStatus === "sending" ? "Enviando avaliação à planilha…" : sheetStatus === "failed" ? "Nota salva; envio à planilha não confirmado. Tente reenviar." : "Você pode confirmar o envio desta avaliação à planilha sem alterar a nota."}</p>{sheetStatus !== "sent" && <Button variant="outline" disabled={sheetStatus === "sending"} onClick={() => sendSheet(recorded.id)}>{sheetStatus === "sending" ? "Enviando…" : "Enviar avaliação à planilha"}</Button>}</div>
  </section>;
  if (!judgeName) return <p className="mt-6 rounded-lg bg-accent p-4">Cadastre seu nome no topo da página antes de avaliar.</p>;
  return <form className="mt-6 border-t pt-6 space-y-6" onSubmit={(event) => {
    event.preventDefault(); if (mutation.isPending) return;
    const parsed = juryEvaluationSchema.safeParse({ ...scores, proposal_id: proposalId, judge_name: judgeName, justification });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Confira as notas e a justificativa."); return; }
    mutation.mutate(parsed.data);
  }}>
    <h2 className="text-xl">Sua avaliação</h2>
    <p className="mb-4 rounded-lg bg-secondary p-3 text-sm">Cada critério recebe de 1 a 10 estrelas. A nota final é a média ponderada: temática 60%, tecnologia 20%, implantação 10% e uso da Lovable 10%.</p>
    <div className="space-y-6">{juryCriteria.map((criterion) => <Stars key={criterion.key} id={`${proposalId}-${criterion.key}`} label={`${criterion.label} (peso ${criterion.weight}%)`} value={scores[criterion.key]} disabled={mutation.isPending} onChange={(value) => setScores((previous) => ({ ...previous, [criterion.key]: value }))} />)}</div>
    <div className="space-y-2"><Label htmlFor={`${proposalId}-justification`}>Justifique a nota total</Label><Textarea id={`${proposalId}-justification`} value={justification} onChange={(event) => setJustification(event.target.value)} required maxLength={2000} rows={5} disabled={mutation.isPending} aria-describedby={`${proposalId}-justification-help`} /><p id={`${proposalId}-justification-help`} className="text-sm text-muted-foreground">Campo obrigatório · até 2.000 caracteres.</p></div>
    <p className="rounded-lg bg-accent p-4 font-semibold" aria-live="polite">Nota final do jurado: {finalScore}/10</p>
    <p className="font-semibold text-sm">Após salvar a nota, não será possível fazer alterações. Confira os quatro critérios e a justificativa antes de enviar.</p>
    <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando nota…" : "Salvar nota"}</Button>
  </form>;
}
