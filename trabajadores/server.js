const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'cafeteria_db',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'admin123',
});

// Crear tabla e insertar datos iniciales
const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trabajadores (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        rol VARCHAR(50) NOT NULL
      )
    `);
    
    const result = await pool.query('SELECT COUNT(*) FROM trabajadores');
    if (parseInt(result.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO trabajadores (nombre, rol) VALUES
        ('María González', 'Gerente General'),
        ('Carlos Ramírez', 'Gerente de Operaciones'),
        ('Ana López', 'Barista'),
        ('Pedro Martínez', 'Barista'),
        ('Laura Torres', 'Barista'),
        ('Juan Pérez', 'Cajero'),
        ('Sofia Herrera', 'Mesero')
      `);
      console.log('✅ Datos iniciales de trabajadores insertados');
    }
  } catch (err) {
    console.error('Error inicializando base de datos:', err);
  }
};

// Endpoints

// Listar todos los trabajadores
app.get('/trabajadores', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM trabajadores ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener trabajadores' });
  }
});

// Agregar trabajador
app.post('/trabajadores', async (req, res) => {
  const { nombre, rol } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO trabajadores (nombre, rol) VALUES ($1, $2) RETURNING *',
      [nombre, rol]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al agregar trabajador' });
  }
});

// Actualizar trabajador
app.put('/trabajadores/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, rol } = req.body;
  try {
    const result = await pool.query(
      'UPDATE trabajadores SET nombre = $1, rol = $2 WHERE id = $3 RETURNING *',
      [nombre, rol, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Trabajador no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar trabajador' });
  }
});

// Eliminar trabajador
app.delete('/trabajadores/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM trabajadores WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Trabajador no encontrado' });
    }
    res.json({ message: 'Trabajador eliminado exitosamente', trabajador: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar trabajador' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'trabajadores' });
});

// Iniciar servidor
const startServer = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 Servicio de Trabajadores corriendo en puerto ${PORT}`);
  });
};

startServer();