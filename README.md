# API TeleGestao

API REST para o sistema TeleGestao, desenvolvida com Node.js, Express e Prisma. Usuários, clientes e ordens de serviço são consultados e persistidos no MySQL/MariaDB.

## Tecnologias

- Node.js com ES modules
- Express 5 e CORS
- Prisma 7 com adaptador `@prisma/adapter-mariadb`
- MySQL 8 ou MariaDB
- bcrypt para hash de senhas
- JSON Web Token para autenticação
- dotenv para configuração por ambiente

## Requisitos

- Node.js 22.12 ou superior e npm
- MySQL 8 ou MariaDB em execução
- Postman, opcional, para testar as rotas

## Instalação e configuração

1. Clone ou baixe o repositório e entre na pasta `teleGestaoBackend`.
2. Crie um banco vazio no MySQL:

   ```sql
   CREATE DATABASE telegestao
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

   O usuário do banco precisa ter permissão para criar e alterar tabelas. Para desenvolvimento, prefira uma conta própria da aplicação em vez de `root`.

3. Crie o arquivo local `.env` a partir do exemplo. No PowerShell, dentro de `teleGestaoBackend/`:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Edite `.env` e configure seus próprios valores:

   ```env
   PORT=3000

   DATABASE_URL="mysql://USUARIO:SENHA_URL_ENCODED@localhost:3306/telegestao"
   DATABASE_HOST="localhost"
   DATABASE_PORT=3306
   DATABASE_USER="USUARIO"
   DATABASE_PASSWORD="SENHA_DO_BANCO"
   DATABASE_NAME="telegestao"

   JWT_SECRET="SUBSTITUA_POR_UM_SEGREDO_ALEATORIO"
   JWT_EXPIRES_IN="8h"
   ```

   `DATABASE_URL` é usada pelas ferramentas de migração do Prisma; as variáveis individuais `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD` e `DATABASE_NAME` são usadas pelo adaptador MariaDB em tempo de execução. Caracteres especiais da senha devem ser codificados para URL em `DATABASE_URL` (por exemplo, `@` como `%40`); em `DATABASE_PASSWORD`, mantenha a senha normal.

   Gere um segredo JWT aleatório com Node.js:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Use o resultado em `JWT_SECRET`. O arquivo `.env` contém credenciais locais: não o compartilhe nem o envie ao Git.

5. Instale dependências e aplique as migrações:

   ```powershell
   npm ci
   npx prisma migrate deploy
   ```

   A instalação executa `prisma generate` pelo script `postinstall`. As migrações criam as tabelas de usuários, clientes e ordens de serviço e os campos de perfil.

## Executar

Modo de desenvolvimento com reinício automático:

```powershell
npm run dev
```

Modo normal:

```powershell
npm start
```

Por padrão, o servidor inicia em `http://localhost:3000`. Verifique a disponibilidade:

```text
GET http://localhost:3000/api/health
```

## Rotas disponíveis

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Não | Verifica se a API está ativa. |
| `POST` | `/api/auth/login` | Não | Valida credenciais do banco e retorna um token JWT. |
| `GET` | `/api/auth/me` | Bearer JWT | Retorna o perfil do usuário autenticado. |
| `PATCH` | `/api/auth/me` | Bearer JWT | Atualiza disponibilidade e preferência de notificações do usuário autenticado. |
| `GET` | `/api/auth/me/foto` | Bearer JWT | Retorna a foto do perfil armazenada no banco. |
| `PUT` | `/api/auth/me/foto` | Bearer JWT | Salva uma foto JPEG, PNG ou WebP de até 5 MB no banco. |
| `DELETE` | `/api/auth/me/foto` | Bearer JWT | Remove a foto do perfil. |
| `PATCH` | `/api/auth/alterar-senha` | Bearer JWT | Altera a senha do usuário autenticado. |
| `GET` | `/api/dashboard` | Bearer JWT | Retorna métricas e ordens lidas do banco. |
| `GET` | `/api/ordens` | Bearer JWT | Lista ordens do banco; técnicos veem ordens abertas e as próprias ordens. |
| `GET` | `/api/ordens/:id` | Bearer JWT | Consulta uma ordem. |
| `POST` | `/api/ordens` | Bearer JWT | Cria uma ordem no banco. |
| `PATCH` | `/api/ordens/:id/pegar` | Bearer JWT | Vincula uma ordem aberta ao técnico autenticado. |
| `PATCH` | `/api/ordens/:id/status` | Bearer JWT | Atualiza o status da ordem. |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/clientes` | Bearer JWT | Operações de clientes persistidas no banco. |
| `GET`, `POST` | `/api/usuarios` | Bearer JWT | Consulta usuários e cadastra usuários no banco. |

O banco não recebe dados de demonstração automaticamente. É necessário cadastrar usuários e clientes reais antes de autenticar e criar ordens. A criação de usuários exige autenticação; o primeiro usuário deve ser provisionado por um processo administrativo seguro.

## Segurança

- Não use a conta `root` ou segredos de desenvolvimento em produção.
- Não versione `.env`, credenciais, tokens ou dados reais.
- Não há seed automático; respostas vazias refletem tabelas sem registros.
- Antes de publicar o backend, revise CORS e configure segredos e banco para produção.
