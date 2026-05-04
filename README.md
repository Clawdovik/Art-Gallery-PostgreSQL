# Art Gallery — PostgreSQL (учебный проект)

Веб-приложение «арт-галерея» с бэкендом на **Node.js + Express + Sequelize** и базой **PostgreSQL**. Исходный код сервера и фронтенда лежит в каталоге **`trade-project(Postgres)/trade-app/`**.

**Текущая версия приложения:** `1.1.0` (см. [CHANGELOG.md](CHANGELOG.md)).

---

## Почему на GitHub у всех файлов одинаковая подпись коммита?

Если в репозитории был сделан **один общий коммит** (например, первый push всего проекта), GitHub в браузере показывает **одно и то же сообщение последнего коммита** в колонке у каждого файла — так устроен интерфейс: это **не текст внутри файлов** и не ошибка. После следующих коммитов у файлов будут отображаться реальные последние изменения по каждому пути.

---

## Что изменилось в версии 1.1.0

Кратко (подробности в [CHANGELOG.md](CHANGELOG.md)):

| Область | Изменение |
|--------|------------|
| Вход / регистрация | Модальное окно не закрывается при выделении текста, если кнопка мыши отпущена на затемнённом фоне. |
| Админ | Логин по умолчанию **Admin**, пароль **111111**; скрипт сброса пароля: `npm run reset-admin` (из каталога `trade-app`). |

---

## Быстрый старт

1. Установите [Node.js](https://nodejs.org/) (LTS) и [PostgreSQL](https://www.postgresql.org/download/).
2. Создайте пустую базу, например: `CREATE DATABASE "trade-app-db";`
3. В терминале:
   ```bash
   cd trade-project(Postgres)/trade-app
   npm install
   ```
4. Создайте файл **`.env`** в каталоге `trade-app` (см. пример ниже и полное руководство в [trade-app/README.md](trade-project(Postgres)/trade-app/README.md)).
5. Запуск: `npm start` или `npm run dev` (Windows: можно `start.server.bat`).

Подробные шаги, переменные окружения, Swagger и сброс пароля администратора — в **[trade-app/README.md](trade-project(Postgres)/trade-app/README.md)**.

---

## Структура репозитория

```
├── CHANGELOG.md          — история версий
├── README.md             — этот файл (обзор репозитория)
└── trade-project(Postgres)/trade-app/   — сервер, API, статический фронт
```

Репозиторий на GitHub: [Art-Gallery-PostgreSQL](https://github.com/Clawdovik/Art-Gallery-PostgreSQL).
