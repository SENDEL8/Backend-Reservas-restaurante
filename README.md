# Backend Examen

Esta es la aplicación de backend para el proyecto Examen, construida con NestJS. Proporciona APIs RESTful y funcionalidad WebSocket para la gestión de clientes, mesas, reservas y autenticación de usuarios.

## Características

*   **Autenticación y Autorización de Usuarios:** Autenticación basada en JWT con control de acceso basado en roles (RBAC) utilizando CASL.
*   **Gestión de Clientes:** Operaciones CRUD para datos de clientes, incluyendo historial de reservas.
*   **Gestión de Mesas:** Operaciones CRUD para mesas, incluyendo actualizaciones de estado y disponibilidad.
*   **Gestión de Reservas:** Crear, leer, actualizar y eliminar reservas.
*   **Actualizaciones en Tiempo Real:** Integración de WebSocket para actualizaciones instantáneas sobre cambios en clientes y mesas.
*   **Tareas Programadas:** Trabajos cron para la verificación automatizada del estado de las reservas.

## Tecnologías Utilizadas

*   **Framework:** NestJS
*   **Base de Datos:** PostgreSQL (a través de TypeORM)
*   **Autenticación:** Passport.js, JWT
*   **Autorización:** CASL
*   **Tiempo Real:** Socket.IO
*   **Programación de Tareas:** Módulo de Programación de NestJS

## Configuración del Proyecto

1.  **Clonar el repositorio:**
    ```bash
    git clone <url-del-repositorio>
    cd backend-examen
    ```

2.  **Instalar dependencias:**
    ```bash
    npm install
    ```

3.  **Variables de Entorno:**
    Cree un archivo `.env` en la raíz del directorio `backend-examen`. Puede usar el archivo `.env.example` (si está disponible) como plantilla.
    Ejemplo de contenido `.env`:
    ```
    DATABASE_URL="postgresql://usuario:contraseña@localhost:5432/nombre_de_la_base_de_datos"
    JWT_SECRET="tu_clave_secreta_jwt"
    # Agregue cualquier otra variable de entorno requerida por la aplicación
    ```

4.  **Migraciones de Base de Datos:**
    Si su configuración de TypeORM utiliza migraciones, es posible que deba ejecutarlas para configurar su esquema de base de datos. Consulte su configuración o documentación de TypeORM para comandos específicos. Un comando común podría ser:
    ```bash
    # npm run typeorm migration:run
    ```
    (Nota: El `package.json` de este proyecto no incluye scripts explícitos de migración de TypeORM, por lo que es posible que deba configurarlos o depender de la opción `synchronize` de TypeORM en desarrollo).

## Ejecución del Proyecto

*   **Modo Desarrollo (con vigilancia de cambios):**
    ```bash
    npm run start:dev
    ```

*   **Modo Producción:**
    ```bash
    npm run start:prod
    ```

## Ejecución de Pruebas

*   **Pruebas Unitarias:**
    ```bash
    npm run test
    ```

*   **Pruebas End-to-End:**
    ```bash
    npm run test:e2e
    ```

*   **Cobertura de Pruebas:**
    ```bash
    npm run test:cov
    ```

## Licencia

Este proyecto está bajo la Licencia MIT.
