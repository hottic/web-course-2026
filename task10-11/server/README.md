# Zen-Money Server (Express + SQLite)

## Установка и запуск
```bash
cd task10-11/server
npm install
npm start
```
Сервер запускается на `http://localhost:3001`.

## Маршруты API
- `GET /categories` — список категорий
- `POST /categories` — создать категорию (`name`, `type`: `income` | `expense`)
- `GET /transactions` — список операций (фильтры SQL: `?category_id=`, `?type=`, `?from=`, `?to=`)
- `POST /transactions` — создать операцию (`amount`, `category_id`, `date`, `comment`)
- `PUT /transactions/:id` — обновить операцию
- `DELETE /transactions/:id` — удалить операцию

## Примеры проверки через curl
```bash
curl http://localhost:3001/categories
curl -X POST http://localhost:3001/categories -H "Content-Type: application/json" -d "{\"name\":\"Кафе\",\"type\":\"expense\"}"
curl -X POST http://localhost:3001/transactions -H "Content-Type: application/json" -d "{\"amount\":450,\"category_id\":1,\"date\":\"2026-04-10\",\"comment\":\"Продукты\"}"
curl "http://localhost:3001/transactions?type=expense&from=2026-04-01"
curl -X PUT http://localhost:3001/transactions/1 -H "Content-Type: application/json" -d "{\"amount\":500,\"category_id\":1,\"date\":\"2026-04-10\",\"comment\":\"Ужин\"}"
curl -X DELETE http://localhost:3001/transactions/1
```
