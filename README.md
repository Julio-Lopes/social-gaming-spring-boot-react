# NexusPlay

Rede social para gamers — perfil com estatísticas, catálogo de jogos integrado com RAWG, feed social com posts e atividades automáticas, comunidades com chat em tempo real, recomendações explicáveis e integração com Twitch.

Projeto fullstack construído do zero como portfólio técnico.

---

## Sumário

- [Stack](#stack)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Schema do banco de dados](#schema-do-banco-de-dados)
- [API REST — endpoints principais](#api-rest--endpoints-principais)
- [WebSocket / STOMP](#websocket--stomp)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Como rodar](#como-rodar)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Testes](#testes)
- [Screenshots](#screenshots)

---

## Stack

### Backend
| Tecnologia | Uso |
|---|---|
| Java 17 | Linguagem |
| Spring Boot 3.5 | Framework principal |
| Spring Security + JWT | Autenticação (access + refresh token com rotação) |
| Spring Data JPA + Hibernate | ORM |
| Flyway | Migrations do banco de dados (V1–V17) |
| PostgreSQL | Banco de dados principal |
| Redis | Cache (recomendações, rankings, status Twitch) e pub/sub (chat) |
| Spring WebSocket + STOMP | Chat em tempo real e notificações push |
| Spring Mail + Thymeleaf | E-mails transacionais (boas-vindas, recuperação de senha, ao vivo) |
| Jackson + JavaTimeModule | Serialização de datas em ISO-8601 UTC |
| RAWG API | Catálogo de jogos (busca, detalhes, capa) |
| Twitch Helix API | Status de stream ao vivo + OAuth Authorization Code |
| MailHog | SMTP fake para desenvolvimento |

### Frontend
| Tecnologia | Uso |
|---|---|
| React 18 + TypeScript | UI |
| Vite | Build tool |
| Redux Toolkit | Estado global (autenticação) |
| TanStack Query v5 | Cache e sincronização de dados remotos |
| React Router v6 | Roteamento com rotas protegidas |
| Tailwind CSS 3 | Estilização com design tokens via CSS variables |
| Axios | HTTP client com interceptor de refresh automático |
| @stomp/stompjs + SockJS | Cliente WebSocket/STOMP para chat e notificações |
| Chakra Petch + Space Mono + Inter | Tipografia (display, mono, corpo) |

### Infraestrutura
| Tecnologia | Uso |
|---|---|
| Docker + Docker Compose | Orquestração de todos os serviços |
| nginx | Serve o frontend e faz proxy reverso de `/api/`, `/uploads/` e `/ws/` para o backend |
| Maven multi-stage build | Build do backend no Docker |
| Node multi-stage build | Build do frontend no Docker |

### Testes
| Tecnologia | Uso |
|---|---|
| JUnit 5 | Framework de testes backend |
| Mockito | Mocks e stubs nos testes unitários |
| Spring Boot Test + MockMvc | Testes de integração com H2 em memória |
| H2 | Banco em memória para testes de integração (Flyway desabilitado) |
| Jest 29 | Framework de testes frontend |
| React Testing Library | Testes de componentes React |
| ts-jest | Transformador TypeScript para Jest |
| @testing-library/jest-dom | Matchers customizados (`toBeInTheDocument`, `toHaveStyle`, etc.) |

---

## Funcionalidades

### Autenticação
- Cadastro e login com JWT (access token 1h + refresh token 7d com rotação)
- Recuperação de senha por e-mail com token de uso único (30 min)
- Logout com invalidação do refresh token no banco

### Perfil
- Avatar com upload de imagem, bio, estatísticas (zerados, jogando, wishlist, favoritos, nota média)
- Distribuição de gêneros mais jogados com barra proporcional
- Banner dinâmico gerado a partir da capa de um jogo favorito aleatório
- Seguir/deixar de seguir outros jogadores
- Aba de atividade (feed pessoal), favoritos, top gêneros e biblioteca

### Catálogo / Biblioteca
- Busca de jogos em tempo real via RAWG (cache local na tabela `games`)
- Status por jogo: Quero jogar / Jogando / Zerado / Abandonado
- Favoritos, nota (1–10), review em texto, data de conclusão
- Grid de destaques com banners por status (zerado = roxo, jogando = verde)
- Atividades automáticas no feed ao mudar status, favoritar ou avaliar

### Feed
- Feed de amigos com paginação infinita
- Posts manuais com texto e imagem opcional
- Cards de atividade com ícone e borda colorida por tipo (zerou, avaliou, favoritou, começou a jogar)
- Card dedicado de review com nota em destaque e cor semântica (verde/âmbar/vermelho)
- Busca de posts por conteúdo, jogo ou autor (`/buscar?q=...`)
- Sidebar com mini-perfil, biblioteca recente e card de recomendação
- Aba "Recomendados" com algoritmo baseado em gêneros favoritos (cache Redis 15 min)

### Comunidades
- 8 comunidades pré-seedadas (RPG, FPS, Aventura, Indie, PC, PlayStation, Xbox, Switch)
- Banner dinâmico de cada comunidade gerado a partir de uma capa aleatória do RAWG para aquele gênero
- Chat em tempo real com arquitetura Redis pub/sub: STOMP → Redis (`chat:{slug}`) → todos os clientes conectados
- Histórico paginado de mensagens
- Somente membros podem enviar mensagens

### Notificações
- Push em tempo real via STOMP (`/user/queue/notifications`) para:
  - Novo seguidor
  - Curtida em post
  - Comentário em post
- Dropdown no sino da topbar com badge de não lidas
- Marcação de todas como lidas ao abrir

### Rankings
- Top jogadores por jogos zerados com nota média
- Pódio visual (top 3 com medalhas ouro/prata/bronze)
- Cache Redis 10 min

### Integração Twitch
- OAuth Authorization Code para vincular conta Twitch
- Verificação de status ao vivo via Helix `Get Streams` (cache Redis 60s)
- Card "Ao vivo agora" no perfil com link direto para a stream
- Desvinculação a qualquer momento

### Visual
- Tema escuro por padrão com toggle claro/escuro
- Topbar pill flutuante com backdrop-blur
- Painéis glass com sombra e border-radius 28px
- Gradiente radial no body
- Totalmente responsivo (mobile-first nos componentes críticos)

---

## Arquitetura

```
Browser
  │
  ▼
nginx (porta 5173 no Docker)
  ├── /           → SPA React (static files)
  ├── /api/*      → proxy → Spring Boot :8080
  ├── /uploads/*  → proxy → Spring Boot :8080 (imagens)
  └── /ws/*       → proxy WebSocket → Spring Boot :8080 (STOMP)
        │
        ▼
  Spring Boot (nexusplay-backend)
  ├── REST API (/api/**)
  ├── WebSocket/STOMP (/ws)
  │     └── Chat: STOMP → persiste no Postgres → publica no Redis (chat:{slug})
  │                                             ↑
  │               Redis Subscriber (ChatRedisSubscriber)
  │                     └── repassa para /topic/communities/{slug}/chat via STOMP
  ├── Notificações: /user/queue/notifications via SimpMessagingTemplate
  ├── Postgres (dados persistentes)
  └── Redis (cache + pub/sub)
```

### Fluxo de autenticação WebSocket
O `JwtAuthenticationFilter` cobre apenas HTTP — o handshake WebSocket (SockJS) é HTTP mas não passa tokens na URL. O `StompAuthChannelInterceptor` autentica o frame STOMP `CONNECT` via header `Authorization: Bearer <token>` e associa o `UserDetails` à sessão STOMP.

---

## Schema do banco de dados

```
users
├── id             UUID PK
├── username       VARCHAR(30) UNIQUE
├── email          VARCHAR(255) UNIQUE
├── password_hash  VARCHAR(255)
├── bio            TEXT
├── avatar_url     VARCHAR(500)
├── twitch_id      VARCHAR(50) UNIQUE
├── twitch_login   VARCHAR(50)
├── twitch_access_token  TEXT
├── twitch_refresh_token TEXT
├── created_at     TIMESTAMPTZ
└── updated_at     TIMESTAMPTZ

games  (cache local do RAWG)
├── id          UUID PK
├── rawg_id     INTEGER UNIQUE
├── title       VARCHAR(255)
├── cover_url   VARCHAR(500)
├── genres      VARCHAR(255)
├── tags        VARCHAR(500)
├── developer   VARCHAR(255)
├── released_at DATE
└── created_at  TIMESTAMPTZ

user_games
├── id           UUID PK
├── user_id      UUID FK → users
├── game_id      UUID FK → games
├── status       VARCHAR(20)  -- quero_jogar | jogando | zerado | abandonado
├── is_favorite  BOOLEAN
├── rating       SMALLINT (1–10)
├── review       TEXT
├── completed_at DATE
├── created_at   TIMESTAMPTZ
└── updated_at   TIMESTAMPTZ
   UNIQUE (user_id, game_id)

posts
├── id            UUID PK
├── user_id       UUID FK → users
├── game_id       UUID FK → games (nullable)
├── type          VARCHAR(20)  -- manual | activity
├── activity_type VARCHAR(30)  -- started_playing | completed | added_favorite | rated
├── content       TEXT
├── image_url     VARCHAR(500)
├── rating        SMALLINT     -- preenchido quando activity_type = rated
├── review        TEXT         -- idem
└── created_at    TIMESTAMPTZ

post_likes
├── post_id    UUID FK → posts  ╮
└── user_id    UUID FK → users  ╯ PK composta

comments
├── id         UUID PK
├── post_id    UUID FK → posts
├── user_id    UUID FK → users
├── content    TEXT
└── created_at TIMESTAMPTZ

followers
├── follower_id  UUID FK → users  ╮
└── following_id UUID FK → users  ╯ PK composta
   CHECK (follower_id <> following_id)

communities
├── id          UUID PK
├── name        VARCHAR(60)
├── slug        VARCHAR(60) UNIQUE
├── description TEXT
├── tag         VARCHAR(40)  -- Gênero | Plataforma
└── created_at  TIMESTAMPTZ

community_members
├── community_id UUID FK → communities  ╮
└── user_id      UUID FK → users        ╯ PK composta

chat_messages
├── id           UUID PK
├── community_id UUID FK → communities
├── user_id      UUID FK → users
├── content      TEXT
└── created_at   TIMESTAMPTZ

notifications
├── id           UUID PK
├── user_id      UUID FK → users  (destinatário)
├── actor_id     UUID FK → users  (quem gerou)
├── type         VARCHAR(30)  -- NEW_FOLLOWER | NEW_LIKE | NEW_COMMENT
├── reference_id UUID         (post_id ou user_id conforme o tipo)
├── read         BOOLEAN
└── created_at   TIMESTAMPTZ

refresh_tokens
├── id         UUID PK
├── user_id    UUID FK → users
├── token      VARCHAR(255) UNIQUE
├── expires_at TIMESTAMPTZ
└── created_at TIMESTAMPTZ

password_reset_tokens
├── id         UUID PK
├── user_id    UUID FK → users
├── token      VARCHAR(255) UNIQUE
├── expires_at TIMESTAMPTZ
└── created_at TIMESTAMPTZ
```

---

## API REST — endpoints principais

### Auth  `POST /api/auth/**` (público)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/auth/register` | Cadastro + e-mail de boas-vindas |
| POST | `/api/auth/login` | Login → access + refresh token |
| POST | `/api/auth/refresh` | Renovar access token |
| POST | `/api/auth/logout` | Invalidar refresh token |
| POST | `/api/auth/forgot-password` | Enviar e-mail de recuperação |
| POST | `/api/auth/reset-password` | Redefinir senha com token |

### Usuários  `GET/PATCH /api/users/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/users/me` | Perfil do usuário autenticado |
| PATCH | `/api/users/me` | Editar bio e avatar |
| GET | `/api/users/search?q=` | Buscar usuários por username |
| GET | `/api/users/{username}` | Perfil público |
| GET | `/api/users/{username}/stats` | Estatísticas (zerados, gêneros, nota média...) |
| POST | `/api/users/{username}/follow` | Seguir usuário |
| DELETE | `/api/users/{username}/follow` | Deixar de seguir |
| GET | `/api/users/{username}/followers` | Lista de seguidores |
| GET | `/api/users/{username}/following` | Lista de seguidos |
| GET | `/api/users/{username}/follow-counts` | Contagens |

### Jogos  `/api/games/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/games/search?query=` | Buscar jogos no RAWG |
| GET | `/api/games/{rawgId}` | Detalhes (com cache local) |
| GET | `/api/games/recommendations?limit=` | Recomendações por gênero (cache Redis 15 min) |

### Biblioteca  `/api/library/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/library/games?status=` | Biblioteca do usuário autenticado |
| PUT | `/api/library/games/{rawgId}` | Adicionar/atualizar jogo na biblioteca |
| GET | `/api/library/games/{rawgId}` | Detalhe de um jogo na biblioteca |
| DELETE | `/api/library/games/{rawgId}` | Remover da biblioteca |
| GET | `/api/library/games/user/{username}?status=` | Biblioteca pública de outro usuário |
| GET | `/api/library/games/{rawgId}/stats` | Estatísticas de um jogo |

### Posts / Feed  `/api/posts/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/posts` | Criar post manual |
| GET | `/api/posts/feed?page=&size=` | Feed de amigos (paginado) |
| GET | `/api/posts/search?q=&page=&size=` | Buscar posts |
| GET | `/api/posts/user/{username}?page=` | Posts de um usuário |
| POST | `/api/posts/{id}/like` | Curtir |
| DELETE | `/api/posts/{id}/like` | Descurtir |
| GET | `/api/posts/{id}/comments` | Listar comentários |
| POST | `/api/posts/{id}/comments` | Comentar |

### Comunidades  `/api/communities/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/communities` | Listar todas |
| GET | `/api/communities/mine` | Comunidades do usuário |
| GET | `/api/communities/{slug}` | Detalhe |
| POST | `/api/communities/{slug}/join` | Entrar |
| DELETE | `/api/communities/{slug}/join` | Sair |
| GET | `/api/communities/{slug}/chat?page=` | Histórico do chat |

### Notificações  `/api/notifications/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/notifications?page=` | Listar notificações |
| GET | `/api/notifications/unread-count` | Contagem de não lidas |
| POST | `/api/notifications/read-all` | Marcar todas como lidas |

### Rankings  `/api/rankings`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/rankings?limit=` | Top jogadores por jogos zerados (cache Redis 10 min) |

### Twitch  `/api/twitch/**`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/twitch/auth-url` | URL de autorização OAuth |
| GET | `/api/twitch/callback?code=` | Processar callback OAuth |
| GET | `/api/twitch/status` | Status de conexão + ao vivo (cache Redis 60s) |
| DELETE | `/api/twitch` | Desvincular conta |

### Upload  `/api/uploads`
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/uploads` | Upload de imagem (PNG/JPEG/WebP/GIF, máx 5 MB) |

---

## WebSocket / STOMP

**Endpoint de conexão:** `ws://localhost:5173/ws` (via nginx proxy)

**Autenticação:** header `Authorization: Bearer <access_token>` no frame STOMP `CONNECT`

| Destino (publish) | Descrição |
|---|---|
| `/app/communities/{slug}/chat` | Enviar mensagem no chat da comunidade |

| Destino (subscribe) | Descrição |
|---|---|
| `/topic/communities/{slug}/chat` | Receber mensagens do chat |
| `/user/queue/notifications` | Receber notificações em tempo real |
| `/user/queue/errors` | Receber erros do servidor |

---

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

```env
# Postgres
POSTGRES_DB=nexusplay
POSTGRES_USER=nexusplay
POSTGRES_PASSWORD=nexusplay

# Redis
REDIS_PORT=6379

# E-mail (MailHog em dev)
MAIL_HOST=mailhog
MAIL_PORT=1025

# JWT — use um secret com 32+ caracteres para HS256
JWT_SECRET=troque-por-um-secret-aleatorio-com-32+chars
JWT_EXPIRATION=3600000        # 1 hora em ms
JWT_REFRESH_EXPIRATION=604800000  # 7 dias em ms

# RAWG (https://rawg.io/apidocs)
RAWG_API_KEY=sua_chave_rawg_aqui

# Twitch (https://dev.twitch.tv/console)
TWITCH_CLIENT_ID=seu_client_id
TWITCH_CLIENT_SECRET=seu_client_secret
TWITCH_REDIRECT_URI=http://localhost:5173/twitch/callback

# Portas
BACKEND_PORT=8080
FRONTEND_PORT=5173
VITE_API_URL=          # vazio = usa mesma origem via nginx proxy
```

---

## Como rodar

### Pré-requisitos
- Docker Desktop
- Git

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/nexusplay.git
cd nexusplay
```

### 2. Configure as variáveis de ambiente
```bash
cp .env.example .env
# Edite .env com suas chaves (RAWG_API_KEY e JWT_SECRET são obrigatórias)
```

### 3. Suba tudo com Docker Compose
```bash
docker compose up -d --build
```

Isso sobe:
- **PostgreSQL** na porta 5432
- **Redis** na porta 6379
- **MailHog** na porta 1025 (SMTP) e 8025 (UI web)
- **Backend** Spring Boot na porta 8080
- **Frontend** nginx na porta 5173

### 4. Acesse
| Serviço | URL |
|---|---|
| Aplicação | http://localhost:5173 |
| MailHog (e-mails) | http://localhost:8025 |
| API (direta) | http://localhost:8080/api |

### Desenvolvimento local (sem Docker para frontend)
```bash
# Terminal 1 — infraestrutura + backend
docker compose up -d postgres redis mailhog backend

# Terminal 2 — frontend com hot reload
cd frontend
npm install
npm run dev
```

### Comandos úteis
```bash
# Rebuild completo
docker compose up -d --build

# Apenas backend (após mudança em Java)
docker compose up -d --build backend

# Apenas frontend (após mudança em TS/CSS)
docker compose up -d --build frontend

# Logs do backend
docker logs nexusplay-backend -f

# Acessar banco de dados
docker exec -it nexusplay-postgres psql -U nexusplay -d nexusplay

# Forçar recriação (recarregar variáveis de ambiente)
docker compose up -d --force-recreate backend

# Testes backend
cd backend && mvn test

# Testes frontend
cd frontend && npm install && npm test
```

---

## Estrutura de pastas

```
nexusplay/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/nexusplay/
│       │   ├── config/          # SecurityConfig, WebSocketConfig, CorsConfig, JacksonConfig, WebConfig, RedisConfig
│       │   ├── common/          # PageResponse<T>, ApiException, GlobalExceptionHandler
│       │   ├── security/        # JWT filter, entry point, UserDetails, STOMP interceptor
│       │   ├── realtime/        # ChatRedisSubscriber
│       │   └── modules/
│       │       ├── auth/        # register, login, refresh, logout, forgot/reset password
│       │       ├── user/        # perfil, busca, seguidores
│       │       ├── game/        # RAWG client, cache, recomendações
│       │       ├── library/     # biblioteca, rankings
│       │       ├── post/        # feed, posts, atividades, busca, comentários
│       │       ├── community/   # comunidades, chat STOMP
│       │       ├── notification/# notificações push
│       │       ├── upload/      # upload de imagens
│       │       └── twitch/      # OAuth, status ao vivo
│       └── resources/
│           ├── application.yml
│           ├── db/migration/    # V1–V17 Flyway
│           └── templates/email/ # welcome.html, reset-password.html, live-now.html
│
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── app/                 # Redux store, hooks, queryClient
│       ├── api/                 # Axios client, types, errors, uploadApi
│       ├── components/          # AppLayout, Avatar, NotificationBell, ThemeToggle, ...
│       ├── hooks/               # useTheme
│       ├── realtime/            # socketClient (STOMP), useNotificationsSocket
│       ├── routes/              # AppRouter, ProtectedRoute
│       ├── styles/              # index.css (design tokens CSS)
│       ├── utils/               # formatRelativeTime, resolveAssetUrl
│       └── features/
│           ├── auth/            # login, cadastro, recuperação de senha
│           ├── feed/            # FeedPage, PostCard, CreatePostForm, SearchPage, recomendações
│           ├── profile/         # ProfilePage, ProfileStats, EditProfileForm
│           ├── catalog/         # CatalogPage, biblioteca, busca RAWG
│           ├── community/       # CommunitiesPage, CommunityPage, chat, banner dinâmico
│           ├── notifications/   # API e tipos
│           ├── rankings/        # RankingsPage
│           └── twitch/          # TwitchConnect, TwitchCallbackPage
│
├── docs/
│   ├── roadmap.md
│   └── decisions.md
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Testes

### Backend — JUnit 5 + Mockito + Spring Boot Test

**Unitários** — serviços isolados com Mockito, sem banco nem rede:

| Classe | Cobertura |
|--------|-----------|
| `AuthServiceTest` | register (sucesso, e-mail duplicado, username duplicado), login (sucesso, credenciais inválidas), logout (revoga token, ignora token inexistente), resetPassword (sucesso + revoga refresh tokens, token expirado) |
| `LibraryServiceTest` | upsert (STARTED_PLAYING, COMPLETED, RATED, nota sem mudança), getStats (contagens + gênero favorito + nota média, usuário não encontrado) |
| `RecommendationServiceTest` | pontuação por gênero, exclusão de jogos já possuídos, uso de cache Redis, biblioteca vazia |

**Integração** — `@SpringBootTest` + MockMvc + H2 em memória, sem Flyway, sem Redis real:

| Classe | Cobertura |
|--------|-----------|
| `AuthControllerIntegrationTest` | `POST /api/auth/register` (201 sucesso, 409 e-mail duplicado, 409 username duplicado, 400 senha curta, 400 e-mail inválido) · `POST /api/auth/login` (200 sucesso com tokens, 401 senha errada, 401 e-mail inexistente) |

```bash
# Rodar todos os testes
cd backend && mvn test

# Só testes unitários
mvn test -Dtest="AuthServiceTest,LibraryServiceTest,RecommendationServiceTest"

# Só integração
mvn test -Dtest="AuthControllerIntegrationTest"
```

---

### Frontend — Jest + React Testing Library

**Unitários de utils:**

| Arquivo | Cobertura |
|---------|-----------|
| `formatRelativeTime.test.ts` | data atual, null/undefined/vazio (fallback seguro), minutos, horas, dias, string ISO sem Z, array Jackson, timestamp numérico |
| `resolveAssetUrl.test.ts` | null/string vazia, URL externa (mantém intacta), `/uploads/` relativo (prefixa API_URL), URL absoluta antiga (normaliza para relativa) |

**Componentes:**

| Arquivo | Cobertura |
|---------|-----------|
| `Avatar.test.tsx` | renderiza imagem com avatarUrl, fallback com inicial (null / undefined), tamanho padrão 40px, tamanho customizado, inicial em maiúsculo |
| `PostCard.test.tsx` | post manual (conteúdo + autor), contagem de curtidas, atividade com jogo, card de review com nota, botão de comentário abre input |

```bash
cd frontend
npm install
npm test              # roda todos + coverage
npm run test:watch    # modo watch
```

**Configuração:** `jest.config.cjs` (CommonJS para compatibilidade com `"type": "module"` no `package.json`), `src/test/setup.ts` importa `@testing-library/jest-dom`.

---

## Screenshots

> Os prints abaixo foram tirados da versão em produção local. Coloque os arquivos `.png` em `assets/` com os nomes indicados.

### Login
![Login](assets/login.png)

### Feed
![Feed](assets/feed.png)

### Catálogo
![Catálogo](assets/catalogo.png)

### Perfil
![Perfil](assets/perfil.png)

### Busca
![Busca](assets/busca.png)

### Comunidades
![Comunidades](assets/comunidades.png)

### Chat da comunidade
![Chat](assets/chat.png)

### Rankings
![Rankings](assets/rankings.png)

### Recomendações
![Recomendações](assets/recomendacoes.png)

### Notificações
![Notificações](assets/notificacoes.png)

### E-mail de boas-vindas
![E-mail boas-vindas](assets/email-welcome.png)

### E-mail de recuperação de senha
![E-mail recuperação](assets/email-reset.png)