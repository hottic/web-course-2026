# Лабораторные работы №10–11. Zen-Money (Full-stack)

Приложение для учёта личных доходов и расходов:
- `server/` — backend на Node.js, Express и SQLite (`better-sqlite3`), порт `3001`.
- `client/` — frontend на чистом JavaScript (ES-модули `api.js`, `ui.js`, `main.js`).

## Запуск

1. Сначала запустите сервер:
```bash
cd task10-11/server
npm install
npm start
```
При первом запуске автоматически создаётся файл базы `server/database.sqlite`, таблицы `categories` и `transactions`, а также добавляются 4 стартовые категории. Файл БД исключён из Git через `.gitignore`.

2. Затем запустите клиент через локальный сервер (так как используются ES-модули):
- Вариант 1: в VS Code ПКМ по `client/index.html` → **Open with Live Server**.
- Вариант 2: в отдельном терминале:
```bash
cd task10-11/client
npx serve .
```
После этого откройте адрес из терминала в браузере.
