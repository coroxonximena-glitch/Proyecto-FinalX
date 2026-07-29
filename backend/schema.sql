-- Crear tabla de Usuarios (también sirve para el CRUD de Adriana y el Login)
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    rol VARCHAR(50) DEFAULT 'Usuario'
);

-- Crear tabla de Alumnos (Nancy y Vanesa)
CREATE TABLE IF NOT EXISTS alumnos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    telefono VARCHAR(20),
    codigo_estudiante VARCHAR(20) UNIQUE NOT NULL
);

-- Crear tabla de Productos de Despensa (Sofia y Cinto)
CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    cantidad INT NOT NULL DEFAULT 0,
    precio DECIMAL(10, 2) NOT NULL,
    fecha_vencimiento DATE
);

-- Crear tabla de Autos (Enzo y José)
CREATE TABLE IF NOT EXISTS autos (
    id SERIAL PRIMARY KEY,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    anio INT NOT NULL,
    color VARCHAR(30) NOT NULL,
    precio DECIMAL(12, 2) NOT NULL,
    placa VARCHAR(20) UNIQUE NOT NULL
);

-- Crear tabla de Mascotas (Diego y Luis)
CREATE TABLE IF NOT EXISTS mascotas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raza VARCHAR(50),
    edad INT,
    nombre_duenio VARCHAR(100) NOT NULL
);

-- Crear tabla de Computadoras (Ximena y Hector)
CREATE TABLE IF NOT EXISTS computadoras (
    id SERIAL PRIMARY KEY,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    procesador VARCHAR(50) NOT NULL,
    ram VARCHAR(20) NOT NULL,
    almacenamiento VARCHAR(30) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL
);

-- Insertar usuario por defecto (Contraseña: admin123, hash de bcrypt)
-- Hashed 'admin123' using bcryptjs
INSERT INTO usuarios (username, password, nombre, rol)
VALUES ('admin', '$2a$10$vI8Yt1W9Fm4iNnQ6tT5gEeR6tqWb/uVzYkE6D4aL3J0Xwz4G8S5Jq', 'Administrador', 'Admin')
ON CONFLICT (username) DO NOTHING;

-- Insertar datos iniciales de prueba para Alumnos
INSERT INTO alumnos (nombre, apellido, email, telefono, codigo_estudiante)
VALUES 
('Nancy', 'Gomez', 'nancy@correo.com', '555-0101', 'ALU001'),
('Vanesa', 'Perez', 'vanesa@correo.com', '555-0102', 'ALU002')
ON CONFLICT DO NOTHING;

-- Insertar datos iniciales de prueba para Productos
INSERT INTO productos (nombre, categoria, cantidad, precio, fecha_vencimiento)
VALUES 
('Arroz Integral 1kg', 'Granos', 50, 2.50, '2027-12-31'),
('Leche Entera 1L', 'Lácteos', 30, 1.20, '2026-09-15')
ON CONFLICT DO NOTHING;

-- Insertar datos de prueba para Autos
INSERT INTO autos (marca, modelo, anio, color, precio, placa)
VALUES 
('Toyota', 'Corolla', 2022, 'Gris', 22000.00, 'P123-ABC'),
('Ford', 'Mustang', 2020, 'Rojo', 35000.00, 'P456-DEF')
ON CONFLICT DO NOTHING;

-- Insertar datos de prueba para Mascotas
INSERT INTO mascotas (nombre, especie, raza, edad, nombre_duenio)
VALUES 
('Firulais', 'Perro', 'Golden Retriever', 3, 'Diego'),
('Michi', 'Gato', 'Siamés', 2, 'Luis')
ON CONFLICT DO NOTHING;

-- Insertar datos de prueba para Computadoras
INSERT INTO computadoras (marca, modelo, procesador, ram, almacenamiento, precio)
VALUES 
('Dell', 'Inspiron 15', 'Intel Core i5', '16GB', '512GB SSD', 750.00),
('Apple', 'MacBook Air', 'Apple M2', '8GB', '256GB SSD', 999.00)
ON CONFLICT DO NOTHING;
