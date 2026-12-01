# Pixel & Play (P&P)

Tienda de juegos de mesa y accesorios de escritorio. Monorepo Fullstack.

- `backend/`: Spring Boot 3 + JPA + SQLite + JWT
- `frontend/`: React + Vite + React-Bootstrap + Axios + Jest

El backend requiere JDK 25 (LTS).

## Ejecutar
```bash
cd backend && mvn spring-boot:run     # http://localhost:8080
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## Usuarios de prueba
- ADMIN: admin@duoc.cl / Admin123!
- CLIENTE: cliente@duoc.cl / Cliente123!

## Pruebas
```bash
cd backend && mvn test
cd frontend && npm test
```