const request = require('supertest');
const app = require('./server');

describe('Pruebas de la API - Sonrisa Dental', () => {
  // Prueba 1: Obtener lista de servicios
  test('GET /api/servicios debe responder 200 y devolver 4 servicios', async () => {
    const res = await request(app).get('/api/servicios');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(4);
  });

  // Prueba 2: Obtener citas registradas
  test('GET /api/citas debe responder 200 y devolver un arreglo', async () => {
    const res = await request(app).get('/api/citas');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // Prueba 3: Crear una cita válida
  test('POST /api/citas debe crear una cita y responder 201', async () => {
    const nuevaCita = {
      paciente_nombre: 'Juan Prueba',
      paciente_correo: 'juan.prueba@correo.com',
      fecha: '2026-06-10',
      hora: '10:30',
      servicio_id: 1
    };
    const res = await request(app).post('/api/citas').send(nuevaCita);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.paciente_nombre).toBe('Juan Prueba');
  });

  // Prueba 4: Validación de error cuando faltan datos
  test('POST /api/citas sin datos debe responder 400', async () => {
    const res = await request(app).post('/api/citas').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // Prueba 5: Error al buscar un servicio que no existe
  test('GET /api/servicios/9999 debe responder 404', async () => {
    const res = await request(app).get('/api/servicios/9999');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});