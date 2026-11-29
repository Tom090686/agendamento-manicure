# 💅 Sistema de Agendamento para Manicure

Site onde as clientes agendam sozinhas: escolhem serviço → dia → horário, e o
agendamento é salvo e abre o WhatsApp com mensagem pronta. Inclui painel
(`/admin`) para a manicure gerenciar tudo.

## Como funciona

- **Página pública (`/`)**: cliente escolhe serviço (com preço), dia (próximos 14
  dias), horário livre (09:00–18:00) e confirma. O horário ocupado some da lista.
- **Painel (`/admin`)**: login com e-mail/senha. Ver/cancelar agendamentos,
  adicionar/remover serviços, bloquear dias de folga, configurar nome e WhatsApp.

## Passo a passo (uma vez só)

### 1. Criar o banco (Supabase — grátis)
1. Acesse https://supabase.com e crie uma conta/ projeto (escolha região São Paulo).
2. No menu lateral, abra **SQL Editor** → New query.
3. Cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
4. Em **Authentication → Users → Add user**, crie o usuário da manicure
   (e-mail + senha) com "Auto confirm user" marcado.
5. Em **Settings → API**, copie a *Project URL* e a *anon public key*.

### 2. Configurar o projeto
```bash
cd agendamento-manicure
npm install
cp .env.example .env
# edite o .env com a URL e a chave do passo 1.5
npm run dev
```
Abra http://localhost:5173 (site) e http://localhost:5173/admin (painel).

### 3. Colocar online (Netlify — você já tem conta!)
1. Suba o projeto para um repositório no GitHub.
2. Em https://app.netlify.com, clique em **Add new site → Import an existing project**.
3. Selecione o repositório — o `netlify.toml` já configura o build
   (`npm run build`, pasta `dist`) e o redirect do React Router automaticamente.
4. Antes do primeiro deploy, em **Site configuration → Environment variables**,
   adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os mesmos
   valores do `.env`.
5. Clique em **Deploy**. Você recebe um link tipo
   `https://agendamento-manicure.netlify.app` — pronto para mandar às clientes!

> 💡 Dá também para trocar o nome do site em **Site configuration → Change site
> name** (ex: `agendamento-daprima.netlify.app`).

## Personalizar
- **Horários de atendimento**: edite `HORARIOS` em `src/utils.js`.
- **Cores/visual**: edite `src/index.css`.
- **Título da aba**: edite `index.html`.
