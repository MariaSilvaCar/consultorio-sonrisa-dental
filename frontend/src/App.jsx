import { useState, useEffect } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function App() {
  const [vista, setVista] = useState('inicio');
  const [servicios, setServicios] = useState([]);
  const [citas, setCitas] = useState([]);
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

  // Estado del formulario de nueva cita
  const [form, setForm] = useState({
    paciente_nombre: '',
    paciente_correo: '',
    fecha: '',
    hora: '',
    servicio_id: ''
  });

  // Cargar servicios y citas desde el Backend
  const cargarDatos = async () => {
    try {
      const [resServicios, resCitas] = await Promise.all([
        fetch(`${API_URL}/servicios`),
        fetch(`${API_URL}/citas`)
      ]);
      const dataServicios = await resServicios.json();
      const dataCitas = await resCitas.json();
      setServicios(dataServicios);
      setCitas(dataCitas);
    } catch (error) {
      mostrarMensaje('No se pudo conectar con el servidor Backend.', 'error');
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje({ texto: '', tipo: '' }), 4000);
  };

  // Manejar envío del formulario (Crear cita - POST)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/citas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (!res.ok) {
        mostrarMensaje(data.error || 'Error al agendar la cita', 'error');
        return;
      }

      mostrarMensaje('¡Cita agendada correctamente!');
      setForm({
        paciente_nombre: '',
        paciente_correo: '',
        fecha: '',
        hora: '',
        servicio_id: ''
      });
      cargarDatos();
      setVista('citas');
    } catch (error) {
      mostrarMensaje('Error de conexión con el servidor.', 'error');
    }
  };

  // Cambiar estado de una cita (Actualizar - PUT)
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      const res = await fetch(`${API_URL}/citas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      });
      if (res.ok) {
        mostrarMensaje(`Estado actualizado a: ${nuevoEstado}`);
        cargarDatos();
      }
    } catch (error) {
      mostrarMensaje('No se pudo actualizar el estado.', 'error');
    }
  };

  // Eliminar una cita (DELETE)
  const eliminarCita = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta cita?')) return;
    try {
      const res = await fetch(`${API_URL}/citas/${id}`, { method: 'DELETE' });
      if (res.ok) {
        mostrarMensaje('Cita eliminada correctamente.');
        cargarDatos();
      }
    } catch (error) {
      mostrarMensaje('No se pudo eliminar la cita.', 'error');
    }
  };

  return (
    <div className="app-container">
      {/* Barra de navegación */}
      <header className="navbar">
        <div className="brand">
          <span className="logo">🦷</span>
          <h1>Sonrisa Dental</h1>
        </div>
        <nav className="nav-links">
          <button className={vista === 'inicio' ? 'active' : ''} onClick={() => setVista('inicio')}>
            Inicio
          </button>
          <button className={vista === 'servicios' ? 'active' : ''} onClick={() => setVista('servicios')}>
            Servicios
          </button>
          <button className={vista === 'agendar' ? 'active' : ''} onClick={() => setVista('agendar')}>
            Agendar Cita
          </button>
          <button className={vista === 'citas' ? 'active' : ''} onClick={() => setVista('citas')}>
            Gestión de Citas
          </button>
        </nav>
      </header>

      {/* Mensaje de notificación */}
      {mensaje.texto && (
        <div className={`alerta ${mensaje.tipo}`}>
          {mensaje.texto}
        </div>
      )}

      {/* Contenido dinámico según la vista elegida */}
      <main className="main-content">
        {/* VISTA 1: INICIO / DASHBOARD */}
        {vista === 'inicio' && (
          <section className="hero">
            <h2>Bienvenido a Sonrisa Dental</h2>
            <p>Sistema integral de gestión de citas odontológicas en línea.</p>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{servicios.length}</h3>
                <p>Servicios disponibles</p>
              </div>
              <div className="stat-card">
                <h3>{citas.length}</h3>
                <p>Citas registradas</p>
              </div>
              <div className="stat-card">
                <h3>{citas.filter((c) => c.estado === 'Confirmada').length}</h3>
                <p>Citas confirmadas</p>
              </div>
            </div>
            <div className="hero-actions">
              <button className="btn-primary" onClick={() => setVista('agendar')}>
                Agendar Nueva Cita
              </button>
              <button className="btn-secondary" onClick={() => setVista('servicios')}>
                Ver Servicios
              </button>
            </div>
          </section>
        )}

        {/* VISTA 2: CATÁLOGO DE SERVICIOS */}
        {vista === 'servicios' && (
          <section>
            <h2>Nuestros Servicios Odontológicos</h2>
            <div className="cards-grid">
              {servicios.map((servicio) => (
                <div key={servicio.id} className="service-card">
                  <h3>{servicio.nombre}</h3>
                  <p>⏱ Duración: {servicio.duracion_minutos} minutos</p>
                  <p className="precio">${servicio.precio.toLocaleString('es-CO')} COP</p>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      setForm({ ...form, servicio_id: String(servicio.id) });
                      setVista('agendar');
                    }}
                  >
                    Reservar este servicio
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* VISTA 3: FORMULARIO PARA AGENDAR CITA */}
        {vista === 'agendar' && (
          <section className="form-section">
            <h2>Agendar una Cita</h2>
            <form onSubmit={handleSubmit} className="cita-form">
              <label>
                Nombre del paciente
                <input
                  type="text"
                  required
                  placeholder="Ej. Carlos Pérez"
                  value={form.paciente_nombre}
                  onChange={(e) => setForm({ ...form, paciente_nombre: e.target.value })}
                />
              </label>

              <label>
                Correo electrónico
                <input
                  type="email"
                  required
                  placeholder="Ej. carlos@correo.com"
                  value={form.paciente_correo}
                  onChange={(e) => setForm({ ...form, paciente_correo: e.target.value })}
                />
              </label>

              <div className="form-row">
                <label>
                  Fecha
                  <input
                    type="date"
                    required
                    value={form.fecha}
                    onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  />
                </label>

                <label>
                  Hora
                  <input
                    type="time"
                    required
                    value={form.hora}
                    onChange={(e) => setForm({ ...form, hora: e.target.value })}
                  />
                </label>
              </div>

              <label>
                Servicio odontológico
                <select
                  required
                  value={form.servicio_id}
                  onChange={(e) => setForm({ ...form, servicio_id: e.target.value })}
                >
                  <option value="">Selecciona un servicio...</option>
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} — ${s.precio.toLocaleString('es-CO')}
                    </option>
                  ))}
                </select>
              </label>

              <button type="submit" className="btn-primary">Confirmar Cita</button>
            </form>
          </section>
        )}

        {/* VISTA 4: GESTIÓN DE CITAS */}
        {vista === 'citas' && (
          <section>
            <h2>Gestión de Citas</h2>
            {citas.length === 0 ? (
              <p>No hay citas registradas aún.</p>
            ) : (
              <div className="table-responsive">
                <table className="citas-table">
                  <thead>
                    <tr>
                      <th>Paciente</th>
                      <th>Servicio</th>
                      <th>Fecha y Hora</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citas.map((cita) => (
                      <tr key={cita.id}>
                        <td>
                          <strong>{cita.paciente_nombre}</strong>
                          <br />
                          <small>{cita.paciente_correo}</small>
                        </td>
                        <td>{cita.servicio_nombre}</td>
                        <td>{cita.fecha} — {cita.hora}</td>
                        <td>
                          <span className={`badge ${cita.estado.toLowerCase()}`}>
                            {cita.estado}
                          </span>
                        </td>
                        <td className="acciones">
                          <select
                            value={cita.estado}
                            onChange={(e) => cambiarEstado(cita.id, e.target.value)}
                          >
                            <option value="Confirmada">Confirmada</option>
                            <option value="Atendida">Atendida</option>
                            <option value="Cancelada">Cancelada</option>
                          </select>
                          <button
                            className="btn-danger"
                            onClick={() => eliminarCita(cita.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;