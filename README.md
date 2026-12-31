# 🦷 Sonrisa Dental — Sistema de Gestión de Citas Odontológicas

Aplicación web Full Stack para la gestión de citas y servicios odontológicos, desarrollada como proyecto individual de Ingeniería Web (CUN).

## Arquitectura del Proyecto

* **`backend/`**: API RESTful construida con **Node.js** y **Express** (CRUD de `servicios` y `citas`, validaciones y variables de entorno con `.env`).
* **`frontend/`**: Interfaz web responsiva construida con **React** y **Vite**, dividida en 4 módulos:
  1. Inicio (Dashboard con resumen de servicios y citas)
  2. Servicios (Catálogo odontológico)
  3. Agendar Cita (Formulario con validaciones)
  4. Gestión de Citas (Actualización de estado y eliminación)
* **`pruebas_api_sonrisa_dental.json`**: Colección de 8 peticiones para probar la API en Postman o Thunder Client.

## Cómo ejecutar este proyecto en otro computador

### 1. Clonar el repositorio 
git clone [https://github.com/MariaSilvaCar/consultorio-sonrisa-dental.git](https://github.com/MariaSilvaCar/consultorio-sonrisa-dental.git)
cd consultorio-sonrisa-dental

## 2. Configurar y encender el Backend en la terminal de Visual Studio Code
cd backend
npm install

Crea un archivo .env dentro de backend, tomando como base .env.example (ejemplo: PORT=3000) y luego ejecuta:
node server.js

El servidor quedará corriendo en http://localhost:3000

## 3. Configurar y encender el Fronted en la terminal
cd frontend
npm install

Crea un archivo .env dentro de frontend con:
VITE_API_URL=http://localhost:3000/api

Y luego ejecuta: npm run dev

Con esto la app quedará disponible en: http://localhost:5173

## 4. Pruebas Automatizadas (QA)
Se deben ejecutar desde la terminal con el siguiente código: 

cd backend
npx jest
