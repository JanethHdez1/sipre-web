# SIPRE — README

> **Proyecto:** SIPRE (Sistema de Gestión de Préstamos Empresariales)

Este README explica cómo ejecutar el proyecto **localmente** y dónde están los archivos que debes modificar según la estructura que tienes en tu workspace.

---

## Estructura del proyecto

```
/SIPRE-WEB                <- Frontend (Vite + React)
  ├─ dist
  ├─ node_modules
  ├─ public
  ├─ src
  ├─ .env                <- Archivo .env del frontend (VITE_API_URL)
  ├─ package.json
  └─ README.md

/SIPRE SERVICE/sipre     <- Backend (Spring Boot)
  ├─ .mvn
  ├─ mvnw
  ├─ mvnw.cmd
  ├─ pom.xml
  ├─ src
  │  └─ main
  │     ├─ java
  │     └─ resources
  │        └─ application.properties   <- archivo a modificar (conexión MySQL, server.port, mail)
  └─ target

.gitignore
README.md (general)
```

---

## Archivos que debes modificar (rutas exactas)

1. **Backend** — `SIPRE SERVICE/sipre/src/main/resources/application.properties`

- `server.port` — puerto donde corre Spring Boot (ej.: `8080`).
- `spring.datasource.url` — URL de conexión a MySQL (host, puerto, nombre de BD `sipreJanV1`).
- `spring.datasource.username` y `spring.datasource.password` — credenciales MySQL.
- Configuración de correo (`spring.mail.*`) — usuario y contraseña (usa App Password para Gmail).

Ejemplo (ajusta credenciales):

```properties
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/sipreJanV1?useSSL=false&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=${MAIL_USER:sipreoficial@gmail.com}
spring.mail.password=${MAIL_PASS:tu_app_password}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```


2. **Frontend** — `SIPRE-WEB/.env` (archivo en la raíz de la carpeta del frontend)

Asegúrate de que la variable apunte al backend y que el puerto sea el mismo que `server.port` del backend:

```env
VITE_API_URL=http://localhost:8080
```

---

## Cómo ejecutar localmente (paso a paso)

### 1) Backend (Spring Boot)

```bash
# ir a la carpeta del backend
cd "SIPRE SERVICE/sipre"

# usar el wrapper maven incluido (Windows: mvnw.cmd)
# Linux / macOS:
./mvnw spring-boot:run

# Windows PowerShell (si estás en Windows):
./mvnw.cmd spring-boot:run
```

El backend arrancará en `http://localhost:<server.port>`.

### 2) Frontend (Vite + React)

```bash
cd SIPRE-WEB
npm install
npm run dev
```

Vite mostrará la URL local donde sirve la app (ej. `http://localhost:5173`). El frontend hará llamadas a la API usando `VITE_API_URL`.

---

## Base de datos (MySQL)

Puedes usar MySQL instalado localmente o un contenedor Docker.

**Crear DB manualmente (si prefieres):**

```sql
CREATE DATABASE sipreJanV1 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**Usando Docker:**

```bash
docker run --name sipre-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=sipreJanV1 -p 3306:3306 -d mysql:8
```

---

### 📌 Carpeta de queries SQL para pruebas
Para realizar pruebas, ejecuta el script SQL con datos de prueba.

**Ruta:**
```
/SIPRE SERVICE/sipre/sql/sample_data.sql
```

### 📝 Cómo ejecutarlos
1. Asegúrate de que MySQL está ejecutándose.
2. Abre tu cliente MySQL favorito (Workbench, DBeaver, consola, etc.).
3. Importa o ejecuta los scripts en el orden indicado.

Ejemplo por consola:
```bash
mysql -u root -p sipreJanV1 < sql/sample_data.sql
```
---

## Errores comunes y soluciones

- **Frontend no encuentra la API:** revisa `VITE_API_URL` y que el backend esté corriendo en el puerto correcto.
- **MySQL rechaza conexión:** revisa host/puerto/usuario/contraseña y que MySQL acepte conexiones desde `localhost`.
- **Puerto ocupado:** si `8080` está ocupado cambia `server.port` y actualiza `VITE_API_URL`.
- **Problemas SMTP (Gmail):** activa 2FA y genera App Password para usar en `spring.mail.password`.
- **CORS:** agrega `@CrossOrigin` en los controllers o configura un `WebMvcConfigurer` para desarrollo.

## Tema claro y oscuro
El botón inferior derecho cambia el tema. Se recuerda en el navegador y, la primera vez, sigue la preferencia del sistema. Los colores están en `src/theme.css`.

## Variables de entorno
- Frontend (`.env`): `VITE_API_URL=http://localhost:8080`
- Backend (opcional): `APP_FRONTEND_URL`, URL del frontend usada en los correos de recuperación (por defecto `http://localhost:5173`).
