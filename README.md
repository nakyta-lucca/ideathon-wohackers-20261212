# 💡 Plataforma do Ideathon DevConverge LATAM Her

> 🇬🇧 **In short:** *a platform I built with Lovable, an AI app builder, for the WoHackers ideathon at DevConverge LATAM Her (Dec 2026). It handled team registration, project submissions and judging, with star ratings, weighted scores and mandatory written feedback.*

Site que criei com a [Lovable](https://lovable.dev) para o ideathon da WoHackers, realizado em 12/12/2026 junto ao evento DevConverge LATAM Her. Ele cuida do evento de ponta a ponta: inscrição dos times, envio das propostas e avaliação dos jurados.

🔗 **[Acesse o site](https://ideathon-wohackers-12122026.lovable.app/)**

![Tela inicial do site do Ideathon](docs/tela-inicial.jpg)

## O desafio

As equipes tinham que responder a uma pergunta: *como usar a tecnologia para identificar, prevenir ou reduzir vieses de gênero em sistemas de inteligência artificial?*

Para isso funcionar em um único dia, a organização precisava reunir em um só lugar as regras, os cadastros, as propostas e as notas.

## O que a plataforma faz

**Para as equipes**
- Criar conta, confirmar o e-mail e recuperar a senha
- Cadastrar o time, com até 4 integrantes, e editar os dados até o prazo estipulado
- Enviar a proposta, com link do protótipo criado na plataforma Lovable e resumo da solução

**Para os jurados**
- Acesso separado, liberado pela organização
- Lista de propostas, sem os contatos dos integrantes
- Notas de 1 a 10 estrelas em quatro critérios, com justificativa obrigatória
- Nota final calculada automaticamente

| Critério | Peso |
|---|---|
| Alinhamento com o tema | 60% |
| Uso de tecnologia na solução | 20% |
| Facilidade de implantação | 10% |
| Uso da plataforma Lovable | 10% |

<img width="1456" height="827" alt="Guia de pontuação dos jurados, com os quatro critérios e a escala de notas" src="https://github.com/user-attachments/assets/e3e9d6d8-9e1d-4f5c-b56f-2a3410fc1be0" />

**Para a organização**
- Painel com times, propostas e histórico de alterações
- Controle de quem é administrador e de quem é jurado
- Envio automático dos cadastros e das notas para o Google Sheets

## Como o projeto evoluiu

### 1. Da ideia ao site
Tínhamos o patrocínio da Lovable e queríamos demonstrar como era fácil e rápido usar a plataforma para construir uma solução. Assim surgiu a ideia de criar nela o próprio site de cadastro de times e propostas.

### 2. O prompt de partida
No primeiro prompt, expliquei o evento, o tema, as regras e os critérios de avaliação. Em seguida, inseri as logos dos patrocinadores e apoiadores.

### 3. O cadastro dos times
Com a página base pronta, partimos para o acesso dos times:
- login com e-mail e senha;
- cadastro do time, limitado a 4 integrantes, com um botão "+" para adicionar cada pessoa;
- envio da proposta, com link da Lovable e resumo da solução;
- horários-limite para o cadastro e para as propostas.

### 4. O que mudou no caminho
Ao descobrir as possibilidades da Lovable, decidimos centralizar também a avaliação no site:
- os jurados ganharam um acesso exclusivo, com login e senha;
- as propostas passaram a aparecer na página dos jurados, sem identificar os integrantes do time;
- a avaliação individual ficou mais lúdica, com estrelas;
- incluímos uma explicação dos critérios e das notas, para que todos os jurados usassem os mesmos conceitos;
- a justificativa se tornou obrigatória, o que trouxe mais transparência;
- o cálculo da nota final foi automatizado, com o peso de cada critério;
- depois de salvas, as notas não podem ser alteradas.

### 5. O acesso da organização
Para que a WoHackers pudesse administrar a página na minha ausência, dei acesso de administrador a mais duas pessoas da comunidade. Também integramos o site ao Google Sheets, que recebia os cadastros e as notas. Assim, a organização e os mentores conseguiam ver melhor onde dar apoio durante o evento.

### 6. O dia do evento
Precisamos ajustar dois prazos: o do cadastro dos times e o do envio das propostas. Comunicamos as duas mudanças no grupo de WhatsApp do Ideathon, para garantir a transparência. Com as notas já calculadas e reunidas em um só lugar, também ficou mais rápido montar o ranking e divulgar as equipes vencedoras.

### 7. O que esse processo mostrou
O primeiro prompt resolveu a base. O restante veio de pensar em quem usaria o site: o que as equipes precisavam enviar, o que os jurados precisavam avaliar e o que a organização precisava acompanhar.

No fim, alcançamos o objetivo: mostrar, na prática, que dá para criar uma solução de forma rápida, fácil e agradável com a Lovable. E o site não ficou só na demonstração: organizou e agilizou todas as entregas do Ideathon.

## Cuidados com segurança e justiça

- Cada equipe vê apenas os próprios dados
- Os prazos são conferidos no banco de dados, e não só na tela
- Depois de salva, a nota de um jurado não pode ser alterada
- Cada jurado avalia cada proposta uma única vez

## Tecnologias

Lovable · React · TypeScript · TanStack Start · Tailwind CSS · Supabase (PostgreSQL) · Google Sheets · Vitest

## Sobre este repositório

Esta é uma cópia do código preparada para publicação, sem dados de participantes, jurados ou chaves de acesso. Para rodar, copie `env.example` para `.env` e preencha com os dados do seu próprio projeto.

```sh
bun install
bun run dev
```

## Autora

**Nakyta Lucca** · [LinkedIn](https://www.linkedin.com/in/nakyta-lucca/) · [GitHub](https://github.com/nakyta-lucca)
