# 🛡️ SecureNotes API

API REST para gerenciamento de notas pessoais com **criptografia ponta a ponta**.  
O conteúdo das notas é criptografado antes de ser salvo no banco de dados — nem o servidor consegue ler o conteúdo sem a chave correta.

## 🔐 Destaques de Segurança

- **AES-256-GCM** — criptografia simétrica com autenticação integrada
- **bcrypt** — hash de senhas com salt automático (custo 10)
- **JWT** — autenticação stateless com expiração de 8h
- **Rate Limiting** — proteção contra brute force (10 tentativas/15min no login)
- **Helmet** — headers HTTP de segurança automáticos
- **Zod** — validação e sanitização de todos os inputs
- **User Enumeration Prevention** — erros de login sempre genéricos

## 🚀 Tecnologias

| Tecnologia         | Uso                      |
| ------------------ | ------------------------ |
| Node.js + Express  | Framework da API         |
| Prisma ORM         | Acesso ao banco de dados |
| SQLite             | Banco de dados local     |
| bcryptjs           | Hash de senhas           |
| jsonwebtoken       | Autenticação JWT         |
| Zod                | Validação de dados       |
| Helmet             | Segurança HTTP           |
| express-rate-limit | Rate limiting            |
| Jest + Supertest   | Testes de integração     |

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) v18+
- npm v9+

## ⚙️ Instalação e Configuração

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/secure-notes-api.git
cd secure-notes-api
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com seus valores:

```env
PORT=3000
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET=seu_segredo_jwt_longo_e_aleatorio
ENCRYPTION_KEY=chave_de_exatamente_32_caracteres
```

> ⚠️ A `ENCRYPTION_KEY` deve ter **exatamente 32 caracteres**.  
> Gere uma chave segura com:
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
> ```

### 4. Configure o banco de dados

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 5. Inicie o servidor

```bash
npm run dev
```

A API estará disponível em `http://localhost:3000`

## 🧪 Testes

```bash
npm test
```

```
PASS src/__tests__/auth.test.js
PASS src/__tests__/notes.test.js

Tests: 19 passed, 19 total
```

## 📡 Endpoints

### Autenticação

| Método | Rota             | Descrição              | Auth |
| ------ | ---------------- | ---------------------- | ---- |
| POST   | `/auth/register` | Registrar novo usuário | ❌   |
| POST   | `/auth/login`    | Login e obter JWT      | ❌   |

### Notas

| Método | Rota         | Descrição             | Auth |
| ------ | ------------ | --------------------- | ---- |
| POST   | `/notes`     | Criar nota            | ✅   |
| GET    | `/notes`     | Listar todas as notas | ✅   |
| GET    | `/notes/:id` | Buscar nota por ID    | ✅   |
| PUT    | `/notes/:id` | Atualizar nota        | ✅   |
| DELETE | `/notes/:id` | Deletar nota          | ✅   |

## 💡 Exemplos de Uso

### Registrar usuário

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "user@email.com", "password": "Senha1234"}'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@email.com", "password": "Senha1234"}'
```

### Criar nota (autenticado)

```bash
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN" \
  -d '{"title": "Minha nota", "content": "Conteúdo secreto"}'
```

### Listar notas

```bash
curl http://localhost:3000/notes \
  -H "Authorization: Bearer SEU_TOKEN"
```

## 🏗️ Estrutura do Projeto

```
secure-notes-api/
├── prisma/
│   ├── schema.prisma        # Modelos do banco de dados
│   └── migrations/          # Histórico de migrations
├── src/
│   ├── __tests__/           # Testes de integração
│   │   ├── auth.test.js
│   │   └── notes.test.js
│   ├── controllers/         # Lógica das rotas
│   │   ├── auth.controller.js
│   │   └── notes.controller.js
│   ├── middlewares/         # Middlewares Express
│   │   ├── auth.middleware.js
│   │   ├── errorHandler.middleware.js
│   │   ├── rateLimiter.middleware.js
│   │   └── validate.middleware.js
│   ├── routes/              # Definição das rotas
│   │   ├── auth.routes.js
│   │   └── notes.routes.js
│   ├── services/            # Serviços reutilizáveis
│   │   ├── crypto.service.js
│   │   └── prisma.js
│   ├── validators/          # Schemas de validação Zod
│   │   ├── auth.validator.js
│   │   └── notes.validator.js
│   ├── app.js               # Configuração do Express
│   └── server.js            # Entry point
├── .env.example             # Template de variáveis de ambiente
├── .gitignore
├── jest.config.js
├── prisma.config.ts
└── package.json
```

## 🔒 Como a Criptografia Funciona

```
Usuário envia:     "Minha nota secreta"
        │
        ▼
  encrypt(content)
        │
        ├─ Gera IV aleatório (12 bytes)
        ├─ Cifra com AES-256-GCM + chave do .env
        └─ Gera Auth Tag (integridade)
        │
        ▼
Salvo no banco:    "a3f1c2...:9b4e...:7d2a1f..."
        │
        ▼
  decrypt(content)
        │
        ▼
Retorna ao usuário: "Minha nota secreta"
```

> Mesmo com acesso direto ao banco de dados, os dados são ilegíveis sem a `ENCRYPTION_KEY`.

## 🛡️ Decisões de Segurança

**Por que AES-256-GCM?**  
O modo GCM (Galois/Counter Mode) além de criptografar, autentica os dados. Qualquer alteração no conteúdo do banco é detectada na descriptografia.

**Por que bcrypt com custo 10?**  
Torna ataques de força bruta computacionalmente caros. Cada hash leva ~100ms — imperceptível para o usuário, mas inviável em escala para atacantes.

**Por que erros genéricos no login?**  
Mensagens como "email não encontrado" permitem que atacantes descubram quais emails estão cadastrados (user enumeration). Mensagem genérica "Credenciais inválidas" elimina esse vetor.

**Por que rate limiting separado no login?**  
O endpoint de login é o alvo principal de ataques de força bruta. Um limite de 10 tentativas por 15 minutos torna ataques automatizados inviáveis.

## 📄 Licença

MIT — sinta-se livre para usar, estudar e modificar.
