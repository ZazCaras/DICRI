# DICRI – Script de Inicialización de Base de Datos (DBStartup)
Este documento contiene **todos los comandos SQL necesarios** para levantar el ambiente de base de datos del sistema DICRI.

Incluye:
1. Creación del schema `dicri`
2. Creación de tablas
3. Inserción de estados de expediente
4. Creación de stored procedures

---

# 1. Crear Schema

```sql
CREATE SCHEMA dicri;
```

# 2. Crear Tablas

```sql
CREATE TABLE dicri.Usuarios (
    UsuarioId INT IDENTITY PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Rol VARCHAR(30) NOT NULL,  -- 'Técnico', 'Coordinador'
    Username VARCHAR(50) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL,
    Activo BIT NOT NULL DEFAULT 1
);

CREATE TABLE dicri.EstadosExpediente (
    EstadoId INT IDENTITY PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL -- Registrado, En Revisión, Aprobado, Rechazado
);


CREATE TABLE dicri.Expedientes (
    ExpedienteId INT IDENTITY PRIMARY KEY,
    NumeroExpediente VARCHAR(50) NOT NULL UNIQUE,
    FechaRegistro DATETIME NOT NULL DEFAULT GETDATE(),
    UsuarioRegistroId INT NOT NULL,
    EstadoId INT NOT NULL,

    FOREIGN KEY (UsuarioRegistroId) REFERENCES dicri.Usuarios(UsuarioId),
    FOREIGN KEY (EstadoId) REFERENCES dicri.EstadosExpediente(EstadoId)
);


CREATE TABLE dicri.Indicios (
    IndicioId INT IDENTITY PRIMARY KEY,
    ExpedienteId INT NOT NULL,
    Descripcion VARCHAR(400) NOT NULL,
    Color VARCHAR(100),
    Tamano VARCHAR(100),
    Peso VARCHAR(100),
    Ubicacion VARCHAR(200),
    UsuarioRegistroId INT NOT NULL,
    FechaRegistro DATETIME NOT NULL DEFAULT GETDATE(),

    FOREIGN KEY (ExpedienteId) REFERENCES dicri.Expedientes(ExpedienteId),
    FOREIGN KEY (UsuarioRegistroId) REFERENCES dicri.Usuarios(UsuarioId)
);


CREATE TABLE dicri.RechazosExpediente (
    RechazoId INT IDENTITY PRIMARY KEY,
    ExpedienteId INT NOT NULL,
    UsuarioCoordinadorId INT NOT NULL,
    Justificacion VARCHAR(500) NOT NULL,
    FechaRechazo DATETIME NOT NULL DEFAULT GETDATE(),

    FOREIGN KEY (ExpedienteId) REFERENCES dicri.Expedientes(ExpedienteId),
    FOREIGN KEY (UsuarioCoordinadorId) REFERENCES dicri.Usuarios(UsuarioId)
);

CREATE TABLE dicri.HistorialExpediente (
    HistorialId INT IDENTITY PRIMARY KEY,
    ExpedienteId INT NOT NULL,
    EstadoId INT NOT NULL,
    UsuarioId INT NOT NULL,
    Fecha DATETIME NOT NULL DEFAULT GETDATE(),

    FOREIGN KEY (ExpedienteId) REFERENCES dicri.Expedientes(ExpedienteId),
    FOREIGN KEY (EstadoId) REFERENCES dicri.EstadosExpediente(EstadoId),
    FOREIGN KEY (UsuarioId) REFERENCES dicri.Usuarios(UsuarioId)
);
```

# 3. Insertar Estados de Expediente

```sql
INSERT INTO dicri.EstadosExpediente (Nombre)
VALUES ('Registrado'), ('En Revisión'), ('Aprobado'), ('Rechazado');

```

# 4. Crear Procedimientos Almacenados

```sql
CREATE PROCEDURE dicri.sp_UsuarioCrear
  @Nombre VARCHAR(100),
  @Rol VARCHAR(30),
  @Username VARCHAR(50),
  @PasswordHash VARCHAR(255)
AS
BEGIN
  INSERT INTO dicri.Usuarios (Nombre, Rol, Username, PasswordHash)
  VALUES (@Nombre, @Rol, @Username, @PasswordHash);

  SELECT SCOPE_IDENTITY() AS UsuarioId;
END;


CREATE PROCEDURE dicri.sp_UsuarioLogin
  @Username VARCHAR(50)
AS
BEGIN
  SELECT UsuarioId, Nombre, Rol, PasswordHash
  FROM dicri.Usuarios
  WHERE Username = @Username
    AND Activo = 1;
END;


CREATE PROCEDURE dicri.sp_ExpedienteCrear
  @NumeroExpediente VARCHAR(50),
  @UsuarioRegistroId INT
AS
BEGIN
  DECLARE @EstadoId INT = (
    SELECT EstadoId FROM dicri.EstadosExpediente WHERE Nombre = 'Registrado'
  );

  INSERT INTO dicri.Expedientes (NumeroExpediente, UsuarioRegistroId, EstadoId)
  VALUES (@NumeroExpediente, @UsuarioRegistroId, @EstadoId);

  DECLARE @ExpedienteId INT = SCOPE_IDENTITY();

  INSERT INTO dicri.HistorialExpediente (ExpedienteId, EstadoId, UsuarioId)
  VALUES (@ExpedienteId, @EstadoId, @UsuarioRegistroId);

  SELECT @ExpedienteId AS ExpedienteId;
END;


CREATE PROCEDURE dicri.sp_ExpedientePorId
  @ExpedienteId INT
AS
BEGIN
  SELECT
    e.*,
    u.Nombre AS TecnicoRegistro,
    est.Nombre AS Estado,
    (
      SELECT TOP 1 r.Justificacion
      FROM dicri.RechazosExpediente r
      WHERE r.ExpedienteId = e.ExpedienteId
      ORDER BY r.RechazoId DESC
    ) AS JustificacionRechazo
  FROM dicri.Expedientes e
  JOIN dicri.Usuarios u ON e.UsuarioRegistroId = u.UsuarioId
  JOIN dicri.EstadosExpediente est ON e.EstadoId = est.EstadoId
  WHERE e.ExpedienteId = @ExpedienteId;
END;


CREATE PROCEDURE dicri.sp_ExpedienteListar
AS
BEGIN
  SELECT e.ExpedienteId,
         e.NumeroExpediente,
         e.FechaRegistro,
         u.Nombre AS TecnicoRegistro,
         est.Nombre AS Estado
  FROM dicri.Expedientes e
  JOIN dicri.Usuarios u ON e.UsuarioRegistroId = u.UsuarioId
  JOIN dicri.EstadosExpediente est ON e.EstadoId = est.EstadoId
  ORDER BY e.FechaRegistro DESC;
END;


CREATE PROCEDURE dicri.sp_IndicioCrear
  @ExpedienteId INT,
  @Descripcion VARCHAR(400),
  @Color VARCHAR(100),
  @Tamano VARCHAR(100),
  @Peso VARCHAR(100),
  @Ubicacion VARCHAR(200),
  @UsuarioRegistroId INT
AS
BEGIN
  INSERT INTO dicri.Indicios (ExpedienteId, Descripcion, Color, Tamano, Peso, Ubicacion, UsuarioRegistroId)
  VALUES (@ExpedienteId, @Descripcion, @Color, @Tamano, @Peso, @Ubicacion, @UsuarioRegistroId);

  SELECT SCOPE_IDENTITY() AS IndicioId;
END;


CREATE PROCEDURE dicri.sp_IndiciosPorExpediente
  @ExpedienteId INT
AS
BEGIN
  SELECT i.*, u.Nombre AS TecnicoRegistro
  FROM dicri.Indicios i
  JOIN dicri.Usuarios u ON i.UsuarioRegistroId = u.UsuarioId
  WHERE i.ExpedienteId = @ExpedienteId;
END;


CREATE PROCEDURE dicri.sp_ExpedienteCambiarEstado
  @ExpedienteId INT,
  @NuevoEstado VARCHAR(50),
  @UsuarioId INT
AS
BEGIN
  DECLARE @EstadoId INT =
    (SELECT EstadoId FROM dicri.EstadosExpediente WHERE Nombre = @NuevoEstado);

  UPDATE dicri.Expedientes SET EstadoId = @EstadoId WHERE ExpedienteId = @ExpedienteId;

  INSERT INTO dicri.HistorialExpediente (ExpedienteId, EstadoId, UsuarioId)
  VALUES (@ExpedienteId, @EstadoId, @UsuarioId);
END;


CREATE PROCEDURE dicri.sp_ExpedienteRechazar
  @ExpedienteId INT,
  @UsuarioCoordinadorId INT,
  @Justificacion VARCHAR(500)
AS
BEGIN
  DECLARE @EstadoRechazado INT =
    (SELECT EstadoId FROM dicri.EstadosExpediente WHERE Nombre = 'Rechazado');

  INSERT INTO dicri.RechazosExpediente (ExpedienteId, UsuarioCoordinadorId, Justificacion)
  VALUES (@ExpedienteId, @UsuarioCoordinadorId, @Justificacion);

  UPDATE dicri.Expedientes SET EstadoId = @EstadoRechazado WHERE ExpedienteId = @ExpedienteId;

  INSERT INTO dicri.HistorialExpediente (ExpedienteId, EstadoId, UsuarioId)
  VALUES (@ExpedienteId, @EstadoRechazado, @UsuarioCoordinadorId);
END;


CREATE PROCEDURE dicri.sp_ReporteExpedientes
  @FechaInicio DATE = NULL,
  @FechaFin DATE = NULL,
  @Estado VARCHAR(50) = NULL
AS
BEGIN
  SELECT e.ExpedienteId,
         e.NumeroExpediente,
         e.FechaRegistro,
         est.Nombre AS Estado,
         u.Nombre AS TecnicoRegistro
  FROM dicri.Expedientes e
  JOIN dicri.EstadosExpediente est ON e.EstadoId = est.EstadoId
  JOIN dicri.Usuarios u ON u.UsuarioId = e.UsuarioRegistroId
  WHERE
    (@FechaInicio IS NULL OR e.FechaRegistro >= @FechaInicio)
    AND (@FechaFin IS NULL OR e.FechaRegistro <= @FechaFin)
    AND (@Estado IS NULL OR est.Nombre = @Estado)
  ORDER BY e.FechaRegistro DESC;
END;


CREATE PROCEDURE dicri.sp_ExpedienteHistorial
  @ExpedienteId INT
AS
BEGIN
  SELECT h.Fecha,
         est.Nombre AS Estado,
         u.Nombre AS Usuario
  FROM dicri.HistorialExpediente h
  JOIN dicri.Usuarios u ON u.UsuarioId = h.UsuarioId
  JOIN dicri.EstadosExpediente est ON est.EstadoId = h.EstadoId
  WHERE h.ExpedienteId = @ExpedienteId
  ORDER BY h.Fecha ASC;
END;

```