# SmartIT

**Sistema inteligente de gestión de incidencias de Tecnologías de Información.**

SmartIT es una aplicación web orientada a centralizar y optimizar la gestión de incidencias de TI, permitiendo registrar solicitudes, asignar técnicos, realizar seguimiento de la atención y utilizar inteligencia artificial para apoyar el análisis y clasificación de incidencias.

---

## 1. Objetivo del proyecto

Desarrollar una plataforma que facilite la administración del ciclo de vida de las incidencias de TI, mejorando la trazabilidad, la atención y la disponibilidad de información para los usuarios y el equipo de soporte.

## 2. Funcionalidades principales

- **Autenticación y autorización:** inicio de sesión mediante JWT y control de acceso por roles.
- **Dashboard:** indicadores y estadísticas de incidencias.
- **Gestión de incidencias:** registro, consulta, búsqueda y filtrado.
- **Asignación de técnicos:** asignación y seguimiento de responsables.
- **Seguimiento:** historial de atención y registro de comentarios.
- **Resolución:** registro de soluciones y actualización del estado.
- **Gestión de usuarios:** creación, consulta, activación y desactivación.
- **Análisis inteligente:** utilización de IA generativa para analizar incidencias, sugerir categorías y prioridades, y registrar la revisión de las recomendaciones.

## 3. Arquitectura tecnológica

| Componente | Tecnología |
|---|---|
| Frontend | React 19, TypeScript y Vite |
| Backend | Java 25 y Spring Boot |
| Persistencia | Spring Data JPA / Hibernate |
| Base de datos | PostgreSQL |
| Seguridad | Spring Security y JWT |
| Comunicación | API REST / JSON |
| Inteligencia artificial | Groq API |
| Control de versiones | Git y GitHub |
| Contenedores | Docker |
| Orquestación local | Docker Compose |
| CI/CD | GitHub Actions |

## 4. Arquitectura general

El siguiente diagrama representa la arquitectura tecnológica de SmartIT, incluyendo sus componentes frontend, backend, persistencia e integración con el servicio de inteligencia artificial Groq.

<p>
  <img
    src="docs/images/smartit-architecture.png"
    alt="Arquitectura general de SmartIT"
    width="100%"
  />
</p>

## 5. Estructura del proyecto

```text
SmartIT/
│
├── .github/
│   └── workflows/          # Pipelines de CI/CD
│
├── backend/                # Aplicación Spring Boot
│
├── frontend/               # Aplicación React
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       ├── services/
│       └── styles/
│
├── database/               # Scripts de base de datos
│
├── deploy/                 # Configuración de despliegue
│
├── .gitattributes
├── .gitignore
└── README.md
```

## 5. Roles del sistema

| Rol | Responsabilidades |
|---|---|
| ADMIN | Administración de usuarios, consulta de incidencias y asignación de técnicos. |
| TECH | Atención de incidencias asignadas, comentarios y registro de soluciones. |
| USER | Registro de incidencias, consulta y seguimiento de sus solicitudes. |

## 6. API REST

Principales recursos disponibles:

| Recurso | Endpoint |
|---|---|
| Autenticación | `/api/v1/auth/login` |
| Dashboard | `/api/v1/dashboard` |
| Incidencias | `/api/v1/tickets` |
| Mis incidencias | `/api/v1/tickets/my` |
| Categorías | `/api/v1/categories` |
| Prioridades | `/api/v1/priorities` |
| Usuarios | `/api/v1/users` |
| Comentarios | `/api/v1/tickets/{id}/comments` |
| Historial | `/api/v1/tickets/{id}/history` |
| Asignaciones | `/api/v1/tickets/{id}/assignments` |
| Análisis IA | `/api/v1/tickets/{id}/ai-analysis` |

Las operaciones están protegidas según los permisos definidos para cada rol.

## 7. Despliegue local

### 7.1. Configuración de variables

En la raíz del proyecto se debe configurar las variables de entorno usando el archivo de ejemplo.

[.env.example](./.env.example)

### 7.2. Construir la solución

Ejecutar el siguiente comando para construir todos los contenedores de docker.

```bash
docker compose --env-file .env -f .\docker-compose.yml up -d --build
```

### 7.3. Acceder a la aplicación

Esperar unos minutos y acceder a la aplicación mediante la siguiente URL

http://localhost:8081

## 7. Despliegue en la nube

Realizar un commit y automaticamente se creará un package en GitHub.

Esperar unos minutos e ingresar a la siguiente URL pública:

https://smartit-frontend.onrender.com

## 8. Configuración del entorno de desarrollo

### 8.1. Requisitos

- Git.
- Node.js y npm.
- Java JDK 25.
- Maven.
- PostgreSQL.
- Visual Studio Code o un IDE compatible con Java.

Docker y Docker Compose se utilizarán para los escenarios de ejecución y despliegue que correspondan.

### 8.2 Frontend

Ingresar a la carpeta:

```bash
cd frontend
```

Instalar dependencias:

```bash
npm install
```

Crear el archivo `.env.development` tomando como referencia `.env.example`:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

Ejecutar:

```bash
npm run dev
```

### 8.3 Backend

Configurar las siguientes variables de entorno:

```env
# PostgreSQL / Docker Compose
POSTGRES_DB=smartit_db
POSTGRES_USER=smartit_user
POSTGRES_PASSWORD=CAMBIAR_POR_UNA_CLAVE_LOCAL

# Spring Boot - conexión a PostgreSQL
DB_URL=jdbc:postgresql://localhost:5432/smartit_db
DB_USERNAME=smartit_user
DB_PASSWORD=CAMBIAR_POR_UNA_CLAVE_LOCAL

# JWT (generar una clave Base64 segura de 32 bytes)
JWT_SECRET=REEMPLAZAR_POR_UN_SECRETO_BASE64

# Administrador inicial
SMARTIT_ADMIN_EMAIL=admin@smartit.com
SMARTIT_ADMIN_PASSWORD=CAMBIAR_POR_UNA_CLAVE_LOCAL

# GROQ AI
GROQ_API_KEY=REEMPLAZAR_POR_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
GROQ_BASE_URL=https://api.groq.com/openai/v1
```

> Los valores anteriores son ejemplos. Cada integrante debe configurar sus propias credenciales. Nunca subir archivos `.env` reales al repositorio.

Ejecutar el backend desde su directorio utilizando Maven:

```bash
cd backend
mvn spring-boot:run
```

### 8.4 Base de datos

Crear la base de datos PostgreSQL:

```sql
CREATE DATABASE smartit_db;
```

Inicializar el schema y las tablas usando el siguiente archivo:

[01_schema.sql](./database/init/01_schema.sql)

### 8.5 Estrategia de trabajo con Git

El proyecto utiliza un repositorio compartido y una estrategia de ramas Feature.

**Ramas**

- `main`: versión estable e integrada.
- `feature/nombre-funcionalidad`: desarrollo de nuevas funcionalidades.
- `fix/nombre-correccion`: corrección de errores.

**Flujo de trabajo**

1. Actualizar la rama main.
2. Crear una rama feature.
3. Desarrollar y probar los cambios.
4. Realizar commits descriptivos.
5. Subir la rama al repositorio remoto.
6. Crear un Pull Request hacia main.
7. Revisar y aprobar los cambios.
8. Realizar el merge.

Ejemplo:

```bash
git checkout main
git pull origin main

git checkout -b feature/nueva-funcionalidad

git add .
git commit -m "feat: add new functionality"

git push -u origin feature/nueva-funcionalidad
```