# Sistema Punto de Venta

Backend Spring Boot + JPA + PostgreSQL | Frontend React + Vite + Tailwind CSS

## Requisitos

- Java 17+
- Maven 3.8+
- Node.js 18+
- PostgreSQL 14+

## Configuración Base de Datos

1. Crear la base de datos en PostgreSQL:
```sql
CREATE DATABASE "punto-venta";
```

2. Editar credenciales en `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=postgres
spring.datasource.password=postgres
```

## Ejecutar Backend

```bash
cd backend
mvn spring-boot:run
```

El backend inicia en `http://localhost:8080`

## Ejecutar Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend inicia en `http://localhost:5173`

## Funcionalidades

| Módulo | Descripción |
|--------|-------------|
| **Proveedores** | CRUD completo de proveedores |
| **Productos** | CRUD con imagen, código de barras (cámara), proveedor opcional |
| **Punto de Venta** | Pantalla completa, búsqueda por nombre/código/cámara, carrito, impresión |
| **Inventario** | Vista de stock, alertas de stock bajo, ajuste de stock |
| **Ventas** | Historial con filtro por fecha, detalle expandible |

## Escaneo de Código de Barras

- Funciona desde computador (webcam) y teléfono móvil (cámara trasera)
- Se usa en el formulario de Productos y en el Punto de Venta
- El navegador solicitará permiso de cámara al primer uso
- Requiere HTTPS en producción (en localhost funciona sin HTTPS)

## API Endpoints

```
GET/POST    /api/proveedores
GET/PUT/DEL /api/proveedores/{id}

GET/POST    /api/productos
GET         /api/productos/codigo/{codigo}
GET         /api/productos/search?nombre=
GET         /api/productos/stock-bajo?minimo=5
PUT/DEL     /api/productos/{id}
PATCH       /api/productos/{id}/stock

GET/POST    /api/ventas
GET         /api/ventas/{id}
GET         /api/ventas/rango?inicio=&fin=
```
