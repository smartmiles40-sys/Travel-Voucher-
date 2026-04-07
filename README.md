# Travel Portal — Sistema de Documentos de Viagem

Portal web full-stack para agências de turismo. A equipe interna cadastra clientes, faz upload dos documentos de viagem por categoria, e cada cliente recebe um link único e visual para acessar seus arquivos.

---

## Pré-requisitos

- Node.js 18+
- Conta no [Supabase](https://supabase.com)
- Conta na [Vercel](https://vercel.com) (para deploy)

---

## Setup Passo a Passo

### 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto
2. Aguarde o projeto inicializar (~2 minutos)

### 2. Rodar o schema SQL

1. No painel do Supabase, vá em **SQL Editor**
2. Copie e cole o conteúdo de `supabase/schema.sql`
3. Execute o script
4. Rode também os comandos de Storage RLS descritos em `supabase/storage.md`

### 3. Configurar o Storage

1. Vá em **Storage** no painel do Supabase
2. Crie um bucket chamado `travel-files`
3. Configure como **Privado** (não público)
4. Aplique as políticas RLS de storage conforme `supabase/storage.md`

### 4. Configurar variáveis de ambiente

```bash
cp .env.example .env.local
```

Preencha o `.env.local` com os valores do seu projeto Supabase:

| Variável | Onde encontrar |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role secret |
| `NEXT_PUBLIC_APP_URL` | URL do seu app (ex: `http://localhost:3000`) |
| `NEXT_PUBLIC_AGENCY_NAME` | Nome da sua agência |

### 5. Rodar localmente

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

---

## Como criar o primeiro usuário interno

O sistema não permite auto-cadastro. Para criar o primeiro usuário:

1. No painel do Supabase, vá em **Authentication → Users**
2. Clique em **Add user → Create new user**
3. Informe e-mail e senha
4. Use essas credenciais para fazer login em `/login`

> Apenas usuários criados manualmente pelo Supabase Dashboard conseguem acessar a área interna.

---

## Como gerenciar clientes

- **Ativar/Desativar**: Use o botão correspondente na listagem de clientes em `/dashboard`
- Clientes desativados têm o portal bloqueado — o link retorna 404
- O slug do cliente nunca é alterado após criação

---

## Deploy na Vercel

1. Faça push do projeto para um repositório GitHub
2. Importe o projeto na [Vercel](https://vercel.com)
3. Configure as variáveis de ambiente (as mesmas do `.env.local`, exceto `NEXT_PUBLIC_APP_URL` que deve ser a URL de produção)
4. Deploy automático a cada push na branch principal

---

## Estrutura do Projeto

```
app/
  login/              → Página de login
  dashboard/          → Listagem de clientes (área interna)
  dashboard/novo/     → Cadastro de cliente
  dashboard/[id]/     → Edição de cliente + upload de arquivos
  viagem/[slug]/      → Portal público do cliente
components/
  internal/           → Componentes da área interna
  portal/             → Componentes do portal público
  shared/             → Componentes reutilizáveis
lib/
  supabase.ts         → Cliente Supabase + funções de dados
  slugify.ts          → Geração de slug com nanoid
  utils.ts            → Formatadores e constantes
middleware.ts         → Proteção de rotas /dashboard/*
supabase/
  schema.sql          → Schema completo do banco de dados
  storage.md          → Guia de configuração do Storage
```

---

## Stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Estilização**: Tailwind CSS
- **Backend/DB**: Supabase (PostgreSQL + Auth + Storage)
- **Deploy**: Vercel
