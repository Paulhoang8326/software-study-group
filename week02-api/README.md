# Week 02 - Express.js API

## Cấu trúc thư mục

```text
week02-api/
├── src/
│   ├── config/         # Cấu hình môi trường (env)
│   ├── controllers/    # Xử lý request/response
│   ├── middlewares/    # Middleware (404, error handler, ...)
│   ├── models/         # Định nghĩa model / schema
│   ├── routes/         # Khai báo các API endpoints
│   ├── services/       # Business logic
│   ├── app.js          # Khởi tạo Express app
│   └── server.js       # Entry point khởi chạy server
├── .env.example        # Mẫu biến môi trường
├── .gitignore
├── package.json
└── README.md
```

## Cách chạy project

1. Cài đặt dependencies:
   ```bash
   npm install
   ```
2. Tạo file `.env` từ `.env.example` (tuỳ chọn):
   ```bash
   cp .env.example .env
   ```
3. Chạy server:
   - Chế độ development (tự động reload):
     ```bash
     npm run dev
     ```
   - Chế độ production:
     ```bash
     npm start
     ```

## Endpoints mặc định

- `GET /` — Kiểm tra server
- `GET /api/health` — Health check API
