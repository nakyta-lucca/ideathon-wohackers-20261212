import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Trophy } from "lucide-react";
import dasa from "@/assets/dasa.jpg.asset.json";
import gupy from "@/assets/gupy.png.asset.json";
import velocity from "@/assets/velocity.jpg.asset.json";
import linuxTips from "@/assets/linux-tips.webp.asset.json";
import kore from "@/assets/kore.png.asset.json";
import wohackers from "@/assets/wohackers-branco.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ideathon DevConverge LATAM Her · 12/12/2026" },
      { name: "description", content: "Cadastre seu time, gerencie participantes e envie sua submissão para o Ideathon do DevConverge LATAM Her." },
      { property: "og:title", content: "Ideathon DevConverge LATAM Her" },
      { property: "og:description", content: "Tecnologia para identificar, prevenir ou reduzir vieses de gênero em IA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const regras = [
  "Cada time deverá ser composto de 3 a 4 participantes.",
  "O cadastro de inscrições e alterações de inscritos por grupo deve ser feito até às 13h do dia 12/12/2026. Não podendo ocorrer alterações após esse horário.",
  "Para a submissão, você deverá disponibilizar o link visível da Lovable para qualquer usuário.",
  "O horário de submissão da solução é às 15h do dia 12/12/2026.",
  "Alterações não são permitidas após às 15h e, caso ocorram, o time estará desqualificado.",
];
const criterios = [
  "Alinhamento com o tema (peso 60%)",
  "Uso de tecnologia na solução (peso 20%)",
  "Ser facilmente implantado sem depender de grandes estruturas e custos (peso 10%)",
  "Utilizar a plataforma da Lovable para apresentar sua solução ao tema proposto (peso 10%)",
];

const premios = [
  {
    lugar: "1º Lugar",
    itens: [
      "Cursos da Linux Tips",
      "Garrafas Exclusivas da Gupy",
      "Descontos Especiais da DASA",
      "Cupons exclusivos da Velocity",
      "Livro “Equipes brilhantes: Como criar grupos fortes e motivados”, de Daniel Coyle.",
    ],
  },
  {
    lugar: "2º Lugar",
    itens: [
      "Cursos da Linux Tips",
      "Garrafas Exclusivas da Gupy",
      "Descontos Especiais da DASA",
      "Cupons exclusivos da Velocity",
    ],
  },
  {
    lugar: "3º Lugar",
    itens: [
      "Garrafas Exclusivas da Gupy",
      "Descontos Especiais da DASA",
      "Cupons exclusivos da Velocity",
    ],
  },
  {
    lugar: "4º Lugar",
    itens: [
      "Garrafas Exclusivas da Gupy",
      "Descontos Especiais da DASA",
      "Cupons exclusivos da Velocity",
    ],
  },
  {
    lugar: "5º Lugar",
    itens: [
      "Garrafas Exclusivas da Gupy",
      "Descontos Especiais da DASA",
    ],
  },
];

const patrocinadores = [
  { nome: "Dasa", logo: dasa, fundo: "bg-card" },
  { nome: "Gupy", logo: gupy, fundo: "bg-card" },
  { nome: "Velocity", logo: velocity, fundo: "bg-card" },
  { nome: "Kore", logo: kore, fundo: "bg-ink" },
  { nome: "Linux Tips", logo: linuxTips, fundo: "bg-ink" },
];

function Index() {
  return (
    <div className="min-h-screen">
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto max-w-5xl px-6 py-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            <span className="font-display text-lg">DevConverge <span className="text-primary">LATAM Her</span></span>
            <img src={wohackers.url} alt="WoHackers" width={64} height={56} fetchPriority="high" className="h-14 w-16 shrink-0 object-contain" />
          </div>
          <Button asChild><Link to="/auth">Crie/acesse seu login</Link></Button>
        </div>
        <div className="mx-auto max-w-5xl px-6 pb-20 pt-10">
          <p className="uppercase tracking-[0.3em] text-sm text-accent">Ideathon · 12.12.2026</p>
          <h1 className="mt-4 text-4xl md:text-6xl leading-tight max-w-3xl">
            Como usar a tecnologia para identificar, prevenir ou reduzir <em className="text-primary">vieses de gênero</em> em sistemas de inteligência artificial?
          </h1>
          <p className="mt-6 max-w-2xl opacity-80">
            Essa é a página do Ideathon no DevConverge LATAM Her, realizado no dia 12/12/2026. Utilize-a para cadastrar seu time, efetuar alterações nos participantes e enviar sua submissão.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg"><Link to="/auth">Crie/acesse seu login</Link></Button>
            <Link to="/jurados" className="text-sm underline underline-offset-4">Área dos jurados</Link>
          </div>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-5xl px-6 py-16 grid gap-12 md:grid-cols-2">
        <section>
          <h2 className="text-3xl">Regras</h2>
          <ol className="mt-6 space-y-4">
            {regras.map((r, i) => (
              <li key={r} className="flex gap-4"><span className="font-display text-2xl text-primary">{i + 1}</span><span className="pt-1">{r}</span></li>
            ))}
          </ol>
          <div className="mt-8 border-t pt-6">
            <p className="mb-3">Acesse o edital com todas as informações e regras:</p>
            <Button asChild variant="outline" className="h-auto whitespace-normal text-left">
              <a href="https://docs.google.com/document/d/1I3KqDOykTPK4-_zui8VcCLAY9lrOlysU/edit" target="_blank" rel="noopener noreferrer">
                Acessar edital completo <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>
        <section>
          <h2 className="text-3xl">Critérios de avaliação</h2>
          <ul className="mt-6 space-y-3">
            {criterios.map((c) => (
              <li key={c} className="rounded-md bg-secondary px-4 py-3">{c}</li>
            ))}
          </ul>
        </section>
        </div>
        <section className="border-y bg-secondary/40" aria-labelledby="premiacao">
          <div className="mx-auto max-w-5xl px-6 py-14">
            <div className="flex items-center gap-3">
              <Trophy className="size-7 text-primary" aria-hidden="true" />
              <h2 id="premiacao" className="text-3xl">Premiação</h2>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {premios.map((premio) => (
                <article key={premio.lugar} className="min-w-0 rounded-md border bg-card p-6">
                  <h3 className="text-2xl text-primary">{premio.lugar}</h3>
                  <ul className="mt-5 list-disc space-y-4 pl-4 marker:text-primary">
                    {premio.itens.map((item) => <li key={item} className="pl-1">{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-5xl px-6 py-14" aria-labelledby="patrocinadores">
          <h2 id="patrocinadores" className="text-3xl">Patrocinadores do Ideathon</h2>
          <div className="mt-8 grid grid-cols-2 items-start gap-6 md:grid-cols-5">
            {patrocinadores.map((patrocinador) => (
              <figure key={patrocinador.nome} className="min-w-0">
                <div className={`flex aspect-[2/1] items-center justify-center overflow-hidden rounded-md px-4 ${patrocinador.fundo}`}>
                  <img src={patrocinador.logo.url} alt={`Logo ${patrocinador.nome}`} className="h-full w-full object-contain" loading="lazy" />
                </div>
                <figcaption className="mt-3 text-center text-sm text-muted-foreground">{patrocinador.nome}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
