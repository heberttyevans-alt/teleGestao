# API TeleGestao

API REST para o sistema TeleGestao, desenvolvida com Node.js e Express. O backend fornece autenticação JWT, consulta de perfil e um dashboard protegido. O dashboard ainda usa dados simulados; o modelo Prisma atual contém somente usuários.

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

   A instalação executa `prisma generate` pelo script `postinstall`. As migrações atuais criam a tabela `Usuario`.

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
| `PATCH` | `/api/auth/alterar-senha` | Bearer JWT | Altera a senha do usuário autenticado. |
| `GET` | `/api/dashboard` | Bearer JWT | Retorna dados agregados simulados para o dashboard. |

Os routers de `/api/ordens`, `/api/clientes` e `/api/usuarios` estão montados no servidor, mas ainda não fornecem funcionalidades completas. O schema contém somente o modelo `Usuario`; ordens e clientes não são persistidos no banco.

## Testar login e dashboard no Postman

O banco recém-criado não contém usuários e ainda não há um fluxo funcional de cadastro. Para criar um usuário de teste, crie temporariamente `seed-test-user.mjs` na raiz do backend:

```javascript
import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "./src/prisma.js";

const email = "teste@exemplo.com";
const senha = await bcrypt.hash("TroqueEstaSenha123!", 10);

await prisma.usuario.upsert({
  where: { email },
  update: {
    nome: "Usuário de Teste",
    senha,
    perfil: "TECNICO",
    ativo: true,
  },
  create: {
    nome: "Usuário de Teste",
    email,
    senha,
    perfil: "TECNICO",
    ativo: true,
  },
});

await prisma.$disconnect();
console.log(`Usuário de teste preparado: ${email}`);
```

Execute o script e remova-o após o teste:

```powershell
node .\seed-test-user.mjs
```

No Postman, envie uma requisição `POST` para `http://localhost:3000/api/auth/login`, usando **Body → raw → JSON**:

```json
{
  "email": "teste@exemplo.com",
  "senha": "TroqueEstaSenha123!"
}
```

Copie o campo `token` da resposta, sem aspas. Para testar o dashboard, envie `GET http://localhost:3000/api/dashboard` e, em **Authorization**, escolha **Bearer Token** e cole o token. A resposta contém ordens de exemplo definidas no código, não dados do banco.

## Segurança e limitações

- Não use a conta `root` ou segredos de desenvolvimento em produção.
- Não versione `.env`, credenciais, tokens ou dados reais.
- O dashboard contém dados simulados.
- As rotas de ordens, clientes e usuários não são recursos prontos para uso.
- Não há seed automático nem testes automatizados configurados.
- Antes de publicar o backend, implemente validação e autorização adequadas, revise CORS e configure segredos e banco para produção.
