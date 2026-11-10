# ARCADIE COLLEGE

## Sistema de gestión de entidades y campañas de correo electrónico

### 1. Descripción del proyecto

Aplicación web desarrollada para Arcadie College, destinada a facilitar la gestión de entidades, la importación de destinatarios y la organización de campañas de correo electrónico.

El sistema integra una interfaz desarrollada con React, un servidor backend con Node.js y Express y una base de datos PostgreSQL.

### 2. Tecnologías utilizadas

**Frontend**
- React 19
- JavaScript
- HTML5 y CSS3
- Vite 8

**Backend**
- Node.js
- Express 5
- Nodemailer
- Multer
- csv-parser
- read-excel-file

**Base de datos**
- PostgreSQL
- Librería `pg` para la conexión con Node.js

### 3. Funcionalidades principales

- Gestión de entidades y sus datos de contacto.
- Creación, consulta y modificación de entidades.
- Activación y desactivación de entidades.
- Importación de destinatarios mediante archivos Excel y CSV.
- Validación de direcciones de correo electrónico.
- Detección de registros duplicados y destinatarios previamente contactados.
- Previsualización de importaciones antes de confirmarlas.
- Selección manual de destinatarios válidos.
- Gestión de plantillas HTML para correos electrónicos.
- Previsualización de mensajes antes del envío.
- Organización de campañas y consulta de sus entidades asociadas.
- Registro y consulta del historial de envíos.

### 4. Estructura del proyecto

```text
ARCADIE_ENTREGA_FINAL/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── templates/
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
├── arcadie_estructura_limpia.sql
└── README.md
```

### 5. Requisitos previos

Para ejecutar el proyecto en un entorno local se necesita:

- Node.js y npm, en versiones compatibles con las dependencias del proyecto.
- PostgreSQL.
- Un editor de código, como Visual Studio Code.
- Credenciales de un servidor SMTP autorizado, si se van a realizar envíos reales.

### 6. Instalación del backend

Desde una terminal situada en la carpeta principal del proyecto:

```bash
cd backend
npm install
```

Crear un archivo `.env` a partir de `.env.example` y configurar las credenciales correspondientes.

Antes de iniciar el servidor, es necesario disponer de una base de datos PostgreSQL y configurar correctamente sus datos de conexión.

Iniciar el servidor:

```bash
npm start
```

En la configuración local utilizada durante el desarrollo, el backend se ejecuta en:

`http://localhost:3000`

### 7. Instalación del frontend

Abrir otra terminal y acceder a la carpeta del frontend:

```bash
cd frontend
npm install
npm run dev
```

Vite mostrará en la terminal la dirección local desde la que se puede acceder a la interfaz.

Es necesario mantener el backend en ejecución para que el frontend pueda consultar y gestionar los datos.

### 8. Configuración de la base de datos

El proyecto utiliza PostgreSQL para almacenar la información de entidades, campañas, plantillas y registros de envío.

Se incluye el archivo:

`arcadie_estructura_limpia.sql`

Este archivo contiene la estructura de la base de datos, sin los registros reales utilizados durante el desarrollo.

**Tablas incluidas:**

- `campana`
- `campana_entidad`
- `campana_envio`
- `entidad`
- `email`
- `email_envio`
- `registro_envios_empresas`

**Procedimiento de configuración:**

1. Crear una nueva base de datos vacía en PostgreSQL.
2. Importar el archivo `arcadie_estructura_limpia.sql` mediante pgAdmin o una herramienta compatible.
3. Comprobar que se han creado correctamente las siete tablas.
4. Configurar las credenciales de conexión en `backend/.env`.
5. Iniciar el backend.

**Validación realizada:**

Durante la preparación de la entrega se restauró correctamente la estructura en una base de datos PostgreSQL vacía.

Se verificó:

- La creación de las siete tablas.
- La ausencia de registros iniciales.
- La conexión del backend con la nueva base de datos.
- La ejecución de consultas desde Node.js.
- La respuesta HTTP 200 del endpoint `GET /entidades`.

Estas comprobaciones confirman que la estructura SQL puede restaurarse y que el backend puede conectarse a ella en el entorno utilizado para las pruebas.

La base de datos entregada no contiene entidades, campañas ni historiales reales. Estos datos deberán incorporarse posteriormente según las necesidades de Arcadie College.

### 9. Variables de entorno

El archivo `backend/.env.example` contiene los nombres de las variables necesarias para configurar la aplicación.

Incluye parámetros de conexión a PostgreSQL, configuración del servidor de correo y opciones de simulación de errores.

Para utilizarlo:

1. Crear una copia de `.env.example`.
2. Renombrar la copia como `.env`.
3. Introducir las credenciales correspondientes al entorno de instalación.
4. Guardar el archivo antes de iniciar el backend.

Por seguridad, el archivo `.env` real no se incluye en el paquete de entrega.

Las credenciales de correo SMTP deben corresponder a una cuenta autorizada por Arcadie College.

### 10. Validaciones y controles

El sistema incorpora comprobaciones para reducir errores en la gestión de destinatarios:

- Validación de formatos de correo electrónico.
- Comprobación de registros duplicados.
- Identificación de direcciones previamente contactadas.
- Validación de archivos Excel y CSV.
- Revisión de los datos importados antes de su confirmación.
- Selección manual de destinatarios válidos.
- Control de los destinatarios seleccionados y excluidos.
- Exclusión de entidades inactivas en los procesos correspondientes.
- Previsualización de mensajes antes de confirmar operaciones de envío.

Estas funcionalidades permiten revisar la información antes de incorporarla a las campañas o utilizarla para comunicaciones.

### 11. Pruebas realizadas

Durante el desarrollo se han realizado pruebas funcionales mediante la interfaz de React, Postman y PostgreSQL.

**Gestión de entidades**
- Consulta de entidades.
- Creación y modificación de registros.
- Comprobación de estados y validaciones.

**Importación de archivos**
- Importación de archivos Excel y CSV.
- Rechazo de archivos con formatos no admitidos.
- Validación de correos electrónicos incorrectos.
- Detección de duplicados.
- Comprobación de destinatarios previamente contactados.
- Previsualización de los datos antes de confirmar su importación.

**Gestión de destinatarios**
- Selección manual de destinatarios.
- Actualización de contadores de seleccionados y excluidos.
- Comprobación del comportamiento de la interfaz al cambiar de plantilla.

**Base de datos y backend**
- Consultas y comprobaciones mediante pgAdmin.
- Pruebas de endpoints mediante Postman.
- Restauración de la estructura SQL en una base de datos vacía.
- Verificación de conexión con PostgreSQL.
- Comprobación de respuesta del endpoint `GET /entidades`.

**Limitación de la validación final**

Los envíos reales a destinatarios externos requieren autorización y configuración de credenciales SMTP válidas.

Por tanto, no se considera completamente verificado el proceso de envío real en el entorno definitivo de Arcadie College ni su correspondiente registro en el historial.

### 12. Consideraciones de seguridad

- No compartir contraseñas ni credenciales SMTP.
- Mantener los archivos `.env` fuera del control de versiones.
- No incluir datos personales ni historiales reales en paquetes de distribución.
- No incluir dependencias instaladas ni registros temporales en la entrega.
- Realizar envíos reales únicamente con autorización.
- Revisar la configuración y los permisos antes de utilizar la aplicación en producción.
- Comprobar los destinatarios y las plantillas antes de confirmar cualquier campaña.

### 13. Estado del proyecto

Aplicación desarrollada durante el periodo de prácticas de Desarrollo de Aplicaciones Web en Arcadie College.

Se han implementado las funcionalidades principales de gestión de entidades, importación de archivos, validación de destinatarios, gestión de campañas y preparación de correos electrónicos.

La aplicación ha sido sometida a pruebas funcionales durante el desarrollo.

Para su puesta en funcionamiento en otro ordenador o entorno será necesario:

- Instalar las dependencias.
- Configurar PostgreSQL y las variables de entorno.
- Incorporar los datos y plantillas que correspondan al entorno de uso.
- Configurar las credenciales SMTP autorizadas.
- Realizar las comprobaciones finales de funcionamiento y envío.

El proyecto se entrega con su código fuente, documentación de instalación y estructura de base de datos preparada para su restauración.