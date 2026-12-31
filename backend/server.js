const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares nos permiten leer JSON y que el Frontend se conecte sin bloqueos
app.use(cors());
app.use(express.json());

// Datos iniciales en la memoria
let servicios = [
  { id: 1, nombre: 'Valoración Odontológica General', duracion_minutos: 30, precio: 40000 },
  { id: 2, nombre: 'Limpieza Dental (Profilaxis)', duracion_minutos: 45, precio: 85000 },
  { id: 3, nombre: 'Blanqueamiento Dental', duracion_minutos: 60, precio: 250000 },
  { id: 4, nombre: 'Control de Ortodoncia', duracion_minutos: 30, precio: 90000 }
];

let citas = [
  {
    id: 1,
    paciente_nombre: 'Ana Gómez',
    paciente_correo: 'ana.gomez@correo.com',
    fecha: '2026-05-15',
    hora: '09:00',
    servicio_id: 2,
    estado: 'Confirmada'
  }
];

let nextCitaId = 2;

// Ruta de prueba para saber que el servidor está funcionando
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de Sonrisa Dental funcionando correctamente' });
});

// Entidad de servicios

// Obtener todos los servicios
app.get('/api/servicios', (req, res) => {
  res.status(200).json(servicios);
});

// Obtener un servicio por ID
app.get('/api/servicios/:id', (req, res) => {
  const id = Number(req.params.id);
  const servicio = servicios.find((s) => s.id === id);
  if (!servicio) {
    return res.status(404).json({ error: 'Servicio no encontrado' });
  }
  res.status(200).json(servicio);
});

// Entidad 2 de citas

// Leer todas las citas con el nombre del servicio
app.get('/api/citas', (req, res) => {
  const citasConServicio = citas.map((cita) => {
    const servicio = servicios.find((s) => s.id === cita.servicio_id);
    return {
      ...cita,
      servicio_nombre: servicio ? servicio.nombre : 'Servicio no disponible'
    };
  });
  res.status(200).json(citasConServicio);
});

// Crear una nueva cita
app.post('/api/citas', (req, res) => {
  const { paciente_nombre, paciente_correo, fecha, hora, servicio_id } = req.body;

  // Validación básica de datos obligatorios
  if (!paciente_nombre || !paciente_correo || !fecha || !hora || !servicio_id) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  // Verificar que el servicio exista
  const servicio = servicios.find((s) => s.id === Number(servicio_id));
  if (!servicio) {
    return res.status(404).json({ error: 'El servicio seleccionado no existe' });
  }

  const nuevaCita = {
    id: nextCitaId++,
    paciente_nombre,
    paciente_correo,
    fecha,
    hora,
    servicio_id: Number(servicio_id),
    estado: 'Confirmada'
  };

  citas.push(nuevaCita);
  res.status(201).json({
    ...nuevaCita,
    servicio_nombre: servicio.nombre
  });
});

// Actualizar una cita existente
app.put('/api/citas/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = citas.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Cita no encontrada' });
  }

  const { paciente_nombre, paciente_correo, fecha, hora, servicio_id, estado } = req.body;

  citas[index] = {
    ...citas[index],
    paciente_nombre: paciente_nombre ?? citas[index].paciente_nombre,
    paciente_correo: paciente_correo ?? citas[index].paciente_correo,
    fecha: fecha ?? citas[index].fecha,
    hora: hora ?? citas[index].hora,
    servicio_id: servicio_id ? Number(servicio_id) : citas[index].servicio_id,
    estado: estado ?? citas[index].estado
  };

  const servicio = servicios.find((s) => s.id === citas[index].servicio_id);
  res.status(200).json({
    ...citas[index],
    servicio_nombre: servicio ? servicio.nombre : 'Servicio no disponible'
  });
});

// Eliminar una cita
app.delete('/api/citas/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = citas.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Cita no encontrada' });
  }

  const citaEliminada = citas.splice(index, 1)[0];
  res.status(200).json({ mensaje: 'Cita eliminada correctamente', cita: citaEliminada });
});

// Iniciar el servidor
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;