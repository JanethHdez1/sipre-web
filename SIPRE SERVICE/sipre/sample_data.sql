-- Insertamos los registros en la tabla 'admin'
INSERT INTO admin (name, apellido, email, password, user_admin, status, role)
VALUES
('Luis', 'Adan', '20223TN159@utez.edu.mx', 'adverso', 'adverso', TRUE, 2),
('Moises', 'Morales', 'moises@example.com', 'Moises', 'moi', TRUE, 2),
('Janeth', 'Hernández', '20223TN061@utez.edu.mx', 'Janeth', 'jan', TRUE, 2),
('Oscar', 'Teko', 'oscar@example.com', 'Oscar', 'america', FALSE, 2),
('Juan', 'Regalado', 'juan@example.com', 'Juan', 'juan', TRUE, 1),
('Jair', 'Antonio', 'jair@example.com', 'Jair', 'jair', TRUE, 1);

-- Insertamos los registros en la tabla 'division'
INSERT INTO division (name, status, siglas, saldo, saldototal)
VALUES
('Finanzas', TRUE, 'FIN', 100000.00, 100000.00),
('Recursos Humanos', TRUE, 'RH', 120000.00, 120000.00),
('Ventas', TRUE, 'VEN', 180000.00, 180000.00),
('Producción', TRUE, 'PROD', 200000.00, 200000.00),
('Tecnología de la Información', TRUE, 'TI', 220000.00, 220000.00);

-- Insertamos los registros en la tabla 'worker'
INSERT INTO worker (id, saldo, saldototal, status, telefono, id_division, email, lastname, name, password, user_worker, direccion, nu_cuenta)
VALUES
  (1, 1500.00, 1500.00, TRUE, '7771112233', 1, 'juan.perez@example.com', 'Pérez', 'Juan', 'Pass!234', 'juanp', 'Calle Robles 123', 'CUENTA001'),
  (2, 800.75, 800.75, TRUE, '7772223344', 1, 'maria.lopez@example.com', 'Lopez', 'María', 'M4r!aL0', 'marial', 'Privada Palmas 45', 'CUENTA002'),
  (3, 1200.00, 1200.00, TRUE, '7773334455', 2, 'carlos.ramirez@example.com', 'Ramírez', 'Carlos', 'C4rl0s#', 'carlosr', 'Av. Central 456', 'CUENTA003'),
  (4, 50.00, 50.00, TRUE, '7774445566', 2, 'ana.gomez@example.com', 'Gómez', 'Ana', 'An@Gomez9', 'anag', 'Calle Sur 33', 'CUENTA004'),
  (5, 3000.00, 3000.00, FALSE, '7775556677', 3, 'luis.martinez@example.com', 'Martínez', 'Luis', 'Lui$M12', 'luism', 'Boulevard Norte 789', 'CUENTA005');

-- Insertamos los registros en la tabla 'buys'
INSERT INTO buys (fecha, monto, id_division, id_worker, status, descripcion, comprobante)
VALUES
  ('2025-10-01', 200.50, 1, 1, 'Completado', 'Compra de material de oficina', ''),
  ('2025-10-05', 99.99, 1, 2, 'Pendiente', 'Subscripción de software', ''),
  ('2025-11-03', 150.00, 2, 3, 'Completado', 'Compra de mouse y teclado', ''),
  ('2025-11-10', 45.25, 2, 4, 'Rechazado', 'Gasto menor de caja chica', ''),
  ('2025-11-12', 500.00, 3, 5, 'Completado', 'Materiales de laboratorio', '');

-- Insertamos los registros en la tabla 'transfer'
INSERT INTO transfer (fecha, monto, id_division, id_worker, status, descripcion, comprobante)
VALUES
  ('2025-09-20', 300.00, 1, 1, 'Completado', 'Transferencia a proveedor A', ''),
  ('2025-10-15', 450.00, 1, 2, 'Pendiente', 'Transferencia por nómina adicional', ''),
  ('2025-10-28', 250.00, 2, 3, 'Completado', 'Pago a freelance de soporte', ''),
  ('2025-11-05', 120.00, 2, 4, 'Rechazado', 'Reintegro de gastos de viaje', ''),
  ('2025-11-18', 800.00, 3, 5, 'Completado', 'Transferencia a sucursal secundaria', '');

-- Consultamos los datos insertados para verificar que se hayan agregado correctamente
SELECT * FROM siprejanv1.admin;
SELECT * FROM siprejanv1.division;
SELECT * FROM siprejanv1.worker;
SELECT * FROM siprejanv1.buys;
SELECT * FROM siprejanv1.transfer;