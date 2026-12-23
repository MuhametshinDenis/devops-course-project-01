![Баннер MiniMarket](assets/banner.png)

Это учебный интернет-магазин для практики DevOps. Пользователь может войти, просматривать каталог, открывать карточки товаров и пользоваться корзиной на клиенте. Администратор также может добавлять, редактировать и удалять товары из интерфейса магазина.

| Компонент | Стек и назначение |
| --- | --- |
| [Web](apps/web) | Next.js, Axios, TanStack Query и компоненты из `src/components/ui` |
| [API](apps/api) | NestJS, REST, cookie-сессии, роли `CUSTOMER` и `ADMIN` |
| PostgreSQL | Пользователи, сессии и товары. Схема и миграции находятся в [apps/api/prisma](apps/api/prisma) |

## Локальный запуск

Понадобятся Node.js 24, pnpm 12.23.0, Git и Docker с Compose. Приложения устанавливают зависимости по собственным lock-файлам. Из корня репозитория:

```bash
cp -n .env.example .env
pnpm install --frozen-lockfile
pnpm -C apps/api install --frozen-lockfile
pnpm -C apps/web install --frozen-lockfile
```

Проверь параметры PostgreSQL в корневом `.env` и запусти базу:

```bash
pnpm compose:up
pnpm -C apps/api db:generate
pnpm -C apps/api db:migrate
```

Запусти `pnpm dev:api` и `pnpm dev:web` в двух терминалах.

- [Магазин](http://localhost:3000)
- [Swagger UI](http://localhost:8000/docs) и [OpenAPI JSON](http://localhost:8000/docs-json)
- [HTTP-запросы для WebStorm](apps/api/http)

При первом запуске выбери «Создать администратора» на экране входа или отправь `POST /init` с email и паролем длиной от 12 до 128 символов. Инициализируй магазин до открытия публичной регистрации. Первый аккаунт получает роль `ADMIN`, а при наличии пользователей в базе `POST /init` отвечает `409 Conflict`.

## Проверки

```bash
pnpm check
```

Перед коммитом Husky отдельно запускает `pnpm lint` и `pnpm typecheck`. Обе команды проверяют API и Web без запуска PostgreSQL. Prisma Client должен быть сгенерирован командой `db:generate` после установки зависимостей или изменения схемы.

Для интеграционных тестов примени миграции к тестовой базе и передай её адрес отдельной переменной окружения:

```bash
DATABASE_URL="$TEST_DATABASE_URL" pnpm -C apps/api db:migrate
DATABASE_URL="$TEST_DATABASE_URL" pnpm -C apps/api test:e2e
```

## Docker

Из корня репозитория:

```bash
docker build -t minimarket-api apps/api
docker build --target migration -t minimarket-migrate apps/api
docker build -t minimarket-web apps/web
```

Запусти PostgreSQL через `pnpm compose:up`. В оболочке экспортируй `DATABASE_URL` с адресом `postgres:5432` и учётными данными из `.env`. В примере ниже используется сеть Compose по умолчанию для каталога `devops-course-project-01`.

```bash
docker run --rm --network devops-course-project-01_default -e DATABASE_URL minimarket-migrate
docker run --rm --network devops-course-project-01_default --name api -e DATABASE_URL -p 8000:8000 minimarket-api
```

Запусти Web в другом терминале:

```bash
docker run --rm --network devops-course-project-01_default -p 3000:3000 minimarket-web
```

Web проксирует запросы `/api` на `http://api:8000`. Для другого адреса передай `--build-arg API_URL=http://сервис:порт` при сборке Web.
