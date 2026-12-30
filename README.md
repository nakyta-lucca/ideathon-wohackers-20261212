# 💡 Plataforma do Ideathon DevConverge LATAM Her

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

![Tela de critérios de avaliação para os jurados]({<img width="1456" height="827" alt="Captura de Tela 2026-12-30 às 15 15 54" src="https://github.com/user-attachments/assets/e3e9d6d8-9e1d-4f5c-b56f-2a3410fc1be0" />)

| Critério | Peso |
|---|---|
| Alinhamento com o tema | 60% |
| Uso de tecnologia na solução | 20% |
| Facilidade de implantação | 10% |
| Uso da plataforma Lovable | 10% |

**Para a organização**
- Painel com times, propostas e histórico de alterações
- Controle de quem é administrador e de quem é jurado
- Envio automático dos cadastros e das notas para o Google Sheets

## Como o projeto evoluiu

1. **Base:** página do evento, critérios de avaliação, prêmios para as equipes, login, cadastro de times e envio de propostas
2. **Organização:** área administrativa e histórico de alterações
3. **Avaliação:** área dos jurados, com notas por estrelas e justificativa
4. **Integração:** cadastros e notas enviados para planilhas
5. **Dia do evento:** ajustes nos prazos conforme a necessidade da organização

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
