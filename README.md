# Sistema de Reseñas Académicas - API (Backend)

Este backend expone una serie de endpoints RESTful diseñados para gestionar reseñas de alumnos hacia profesores garantizando el anonimato y previniendo el spam. Está construido con Node.js, Express y Supabase.

## Tabla de Contenidos
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Uso Local](#instalación-y-uso-local)
- [Autenticación](#autenticación)
- [Endpoints](#endpoints)
  - [Autenticación](#1-autenticación)
  - [Catálogos](#2-catálogos-profesores-y-materias)
  - [Reseñas](#3-reseñas)

---

## Requisitos Previos

- **Node.js** (v14 o superior)
- **Supabase**: Haber ejecutado el script `database.sql` en tu proyecto de Supabase.

## Instalación y Uso Local

1. Clona el repositorio e instala las dependencias:
   ```bash
   npm install
   ```
2. Configura las variables de entorno creando un archivo `.env` en la raíz del proyecto `backend/`:
   ```env
   SUPABASE_URL=https://tu-proyecto.supabase.co
   SUPABASE_KEY=tu-anon-key-de-supabase
   JWT_SECRET=tu_clave_secreta_jwt
   PORT=3000
   ```
3. Inicia el servidor en modo desarrollo:
   ```bash
   npm start
   ```

La API estará disponible en la URL base: **`http://localhost:3000/api/v1`**

---

## Autenticación

Casi todos los métodos de modificación de datos requieren autenticación. La API utiliza **JSON Web Tokens (JWT)**.
Para acceder a rutas protegidas, el cliente debe enviar el token en los encabezados HTTP:

```http
Authorization: Bearer <TU_TOKEN_JWT>
```

---

## Endpoints

### 1. Autenticación

#### Registrar Usuario
- **Ruta:** `POST /auth/register`
- **Descripción:** Registra un nuevo estudiante o administrador.
- **Body (`application/json`):**
  ```json
  {
    "email": "estudiante@cetech.edu",
    "password": "mypassword123",
    "role": "student" // 'student' o 'admin'
  }
  ```
- **Respuestas:**
  - `201 Created`: Usuario creado exitosamente.
  - `409 Conflict`: El email ya está registrado.

#### Iniciar Sesión (Login)
- **Ruta:** `POST /auth/login`
- **Descripción:** Inicia sesión y obtiene un token JWT válido por 24 horas.
- **Body (`application/json`):**
  ```json
  {
    "email": "estudiante@cetech.edu",
    "password": "mypassword123"
  }
  ```
- **Respuestas:**
  - `200 OK`: Devuelve un token y los datos del usuario.
  - `401 Unauthorized`: Credenciales inválidas.

---

### 2. Catálogos (Profesores y Materias)

#### Obtener Todos los Profesores
- **Ruta:** `GET /teachers`
- **Descripción:** Devuelve una lista de todos los profesores disponibles.
- **Respuestas:**
  - `200 OK`: Lista de profesores.

#### Obtener Todos las Materias
- **Ruta:** `GET /subjects`
- **Descripción:** Devuelve una lista de todas las materias.
- **Respuestas:**
  - `200 OK`: Lista de materias.

---

### 3. Reseñas

#### Crear una Reseña
- **Ruta:** `POST /reviews`
- **Descripción:** Crea una reseña en estado "fantasma" (`pending`). Requiere estar autenticado como estudiante. El sistema asocia el `student_id` directamente desde el Token JWT para evitar manipulaciones.
- **Headers Requeridos:** `Authorization: Bearer <token>`
- **Body (`application/json`):**
  ```json
  {
    "teacher_id": "uuid-del-profesor",
    "subject_id": "uuid-de-la-materia",
    "period_id": "2023/1",
    "rating": 5,
    "comment": "Excelente profesor, muy claro en sus explicaciones."
  }
  ```
- **Respuestas:**
  - `201 Created`: Reseña recibida (en estado `pending`).
  - `400 Bad Request`: Faltan campos o el rating está fuera de rango (1-5).
  - `409 Conflict`: Este usuario ya envió una reseña para este profesor/materia en este periodo.

#### Obtener Reseñas de un Profesor
- **Ruta:** `GET /teachers/:teacherId/reviews`
- **Descripción:** Endpoint PÚBLICO para listar todas las reseñas de un profesor. **Solo retorna reseñas aprobadas (`status = 'approved'`)** y omite el ID del estudiante para garantizar anonimato total.
- **Parámetros URL:** `teacherId` (UUID)
- **Respuestas:**
  - `200 OK`: Arreglo de reseñas.

#### Actualizar Estado de una Reseña (Solo Admins)
- **Ruta:** `PUT /reviews/:id/status`
- **Descripción:** Permite a un administrador cambiar el estado de la reseña a `approved` o `rejected`.
- **Headers Requeridos:** `Authorization: Bearer <token-de-admin>`
- **Parámetros URL:** `id` (UUID de la reseña)
- **Body (`application/json`):**
  ```json
  {
    "status": "approved"
  }
  ```
- **Respuestas:**
  - `200 OK`: Estado actualizado.
  - `403 Forbidden`: El token no pertenece a un administrador.
  - `404 Not Found`: Reseña no encontrada.
