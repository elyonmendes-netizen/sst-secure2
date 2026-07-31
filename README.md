# SST SECURE — Sistema Multiusuário

Sistema de Segurança do Trabalho com autenticação real, multiusuário, histórico por usuário e painel administrativo.

---

## 🏗️ Arquitetura

- **Frontend + Backend:** Next.js (hospedado no Vercel, gratuito)
- **Banco de dados + Auth:** Supabase (gratuito até 500MB)
- **Cada usuário:** loga com e-mail e senha, vê apenas o que fez
- **Admin:** vê histórico completo de todos os usuários com data/hora

---

## 🚀 Como publicar (passo a passo)

### PASSO 1 — Supabase

1. Acesse **supabase.com** → crie uma conta → New Project
2. Vá em **SQL Editor → New Query** → cole o conteúdo de `supabase_schema.sql` → Run
3. Vá em **Settings → API** e copie:
   - **Project URL**
   - **anon public** key
   - **service_role** key (cuidado: nunca expor essa no frontend)
4. Vá em **Authentication → Settings** e desative "Confirm email" para facilitar (pode reativar depois)

### PASSO 2 — Criar o primeiro admin manualmente

No Supabase → **Authentication → Users** → **Invite user** → informe seu e-mail.

Depois no **SQL Editor** execute:
```sql
UPDATE perfis SET role = 'admin', nome = 'Seu Nome', cargo = 'Administrador'
WHERE email = 'seu@email.com';
```

### PASSO 3 — GitHub

```bash
git init
git add .
git commit -m "primeiro commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/sst-secure.git
git push -u origin main
```

### PASSO 4 — Vercel

1. Acesse **vercel.com** → New Project → importe o repositório
2. Em **Environment Variables** adicione as 3 variáveis:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Clique em **Deploy**

Pronto! Você terá um link tipo `sst-secure.vercel.app` 🎉

---

## 👥 Como adicionar usuários

1. Acesse o sistema como admin
2. Vá em **Administração → Usuários do Sistema**
3. Preencha nome, cargo, e-mail e senha
4. Compartilhe o link do sistema + e-mail + senha com o usuário

---

## 📋 Funcionalidades

- ✅ Login real com e-mail e senha (Supabase Auth)
- ✅ Cada usuário vê e emite seus próprios documentos
- ✅ Admin vê histórico completo de todos com data/hora
- ✅ Admin cria e remove usuários
- ✅ EPI com assinatura por canvas + PIN do colaborador
- ✅ APR, PT e Checklist de máquinas
- ✅ Exportação do histórico em CSV
- ✅ Alertas de estoque crítico de EPI
- 🔜 Integração com leitor biométrico real
- 🔜 Geração de fichas em PDF

---

## 🔑 Variáveis de ambiente (.env.local)

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
```
