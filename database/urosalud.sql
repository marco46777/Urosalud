CREATE DATABASE IF NOT EXISTS uro CHARACTER SET utf8mb4;
USE uro;
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rol ENUM('paciente','medico','secretaria') NOT NULL DEFAULT 'paciente',
  nombre VARCHAR(80) NOT NULL, apellido VARCHAR(80),
  cedula VARCHAR(12) UNIQUE, correo VARCHAR(120) NOT NULL UNIQUE,
  clave_hash VARCHAR(255) NOT NULL, nacimiento DATE,
  telefono VARCHAR(20), direccion VARCHAR(150), ciudad VARCHAR(60), genero VARCHAR(20)
);
CREATE TABLE medicos (
  id INT PRIMARY KEY, usuario_id INT, nombre VARCHAR(100) NOT NULL,
  servicio VARCHAR(120) NOT NULL, desde TIME NOT NULL, hasta TIME NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
CREATE TABLE citas (
  id INT AUTO_INCREMENT PRIMARY KEY, paciente_id INT NOT NULL, medico_id INT NOT NULL,
  fecha DATE NOT NULL, hora TIME NOT NULL, tipo VARCHAR(40), convenio VARCHAR(40),
  estado ENUM('Agendada','Atendida','Cancelada') NOT NULL DEFAULT 'Agendada',
  FOREIGN KEY (paciente_id) REFERENCES usuarios(id),
  FOREIGN KEY (medico_id) REFERENCES medicos(id)
);
CREATE TABLE pqrsd (
  id INT AUTO_INCREMENT PRIMARY KEY, tipo VARCHAR(40) NOT NULL, nombre VARCHAR(120),
  correo VARCHAR(120), asunto VARCHAR(150) NOT NULL, descripcion TEXT NOT NULL,
  creada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO medicos (id,nombre,servicio,desde,hasta) VALUES
 (1,'Dr. Jhonaiker Hernández','Enfermedades de transmisión sexual','10:00','16:00'),
 (2,'Dr. Marco Rhenals','Consulta médica especializada','10:30','14:00'),
 (3,'Dr. Edison Enrique','Procedimientos diagnósticos urológicos','11:30','16:30'),
 (4,'Dra. Isabella Mountbatten-Windsor','Disfunciones sexuales femeninas','11:30','17:00');
