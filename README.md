# Sistema de Gestión de Evidencias – DICRI  
Aplicación Full-Stack para la Dirección de Investigación Criminalística (DICRI)

Este sistema permite registrar expedientes, gestionar indicios, administrar estados (Revisión, Aprobado, Rechazado), generar historial de cambios y manejar flujos de aprobación por parte de un Coordinador.

La aplicación está compuesta por:

- **Frontend:** React + Vite + Tailwind  
- **Backend:** Node.js + Express + JWT + Swagger  
- **Base de Datos:** SQL Server  
- **Infraestructura:** Docker + Docker Compose

---

# Características principales

- Registro y listado de expedientes  
- Registro de indicios asociados a cada expediente  
- Flujo de aprobación/rechazo gestionado por un Coordinador  
- Historial de estados del expediente  
- Autenticación JWT con roles (Técnico / Coordinador)  
- Documentación completa de APIs con Swagger  
- Ejecución del sistema mediante Docker Compose  

---

#  Requisitos previos

- Docker Desktop instalado   
- Puerto **3000** libre (backend)  
- Puerto **5173** libre (frontend)  
- Puerto **1433** libre (SQL Server)

---

#  Levantando el proyecto con Docker

## 1. Construir contenedores
Antes de construir, se requiere crear los archivos `.env` necesarios.

El repositorio incluye archivos:

- **`.envExample`** > para el backend  
- **`.envExample`** > para el frontend  
- **`.envExample`** > para Docker y variables globales  

Puedes copiarlos directamente para generar tus archivos `.env` reales.

---

Una vez configurados, ya se puede hacer el build:

```bash
docker compose build
docker compose up -d
```

Esto levantará:
| Servicio   | URL                                                              |
| ---------- | ---------------------------------------------------------------- |
| SQL Server | localhost:1433                                                   |
| Backend    | [http://localhost:3000](http://localhost:3000)                   |
| Swagger    | [http://localhost:3000/api-docs](http://localhost:3000/api/docs) |
| Frontend   | [http://localhost:5173](http://localhost:5173)                   |


## 2. Iniciar y llenar Base de Datos
Ejecutar el contenido del archivo del repositorio en la base de datos. 
`DBStartup.md`

- Este archivo contiene:
- Crear schema `dicri`
- Crear tablas
- Crear stored procedures
- Insertar estados base
- Crear usuarios iniciales


## 3. Crear Usuarios (Técnico y Coordinador) desde Swagger
El backend no permite usar ninguna operación sin autenticación.
Por eso, primero debes crear los usuarios utilizando el endpoint: `/api/auth/crearUsuario`
![Endpoint Crear Usuario](crearUsuarioEndpoint.png)

```json
Usuario Técnico de prueba: 
{
  "nombre": "Técnico Demo",
  "username": "tecnico",
  "password": "Tecnico123!",
  "rol": "Técnico"
}

Usuario Coordinador de prueba: 
{
  "nombre": "Coordinador Demo",
  "username": "coordinador",
  "password": "Coord123!",
  "rol": "Coordinador"
}
```

> **Nota importante sobre autenticación en Swagger**
>
> Después de registrar un usuario (Técnico o Coordinador) y realizar el login desde Swagger usando:
>
> `POST /api/auth/login`
>
> Swagger **NO habilita automáticamente** los endpoints protegidos.
> Debes copiar el token JWT que aparece en la respuesta:
>
> ```json
> "token": "AQUI_EL_JWT"
> ```
>
> Luego hacer clic en el botón **Authorize** (candado) en la parte superior derecha de Swagger.
> ![Imagen de Available Authorizations en Swagger](AvAuthSwagger.png)
>
> Una vez autorizado, ya podrás usar todos los endpoints autenticados
>
> Si no se realiza este paso, Swagger mostrará errores **401 Unauthorized** o **403 Forbidden**.




---
```
Autor: Diego Vallejo :)
```