const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3004;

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
      CREATE TABLE IF NOT EXISTS postres (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        precio DECIMAL(10, 2) NOT NULL
      )
    `);
    
    const result = await pool.query('SELECT COUNT(*) FROM postres');
    if (parseInt(result.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO postres (nombre, descripcion, precio) VALUES
        ('Pan de Mantequilla', 'Pan suave con mantequilla fresca', 2.50),
        ('Pan Dulce', 'Pan tradicional con azúcar y canela', 2.00),
        ('Torta de Chocolate', 'Deliciosa torta de chocolate con ganache', 4.50),
        ('Muffin de Arándanos', 'Muffin casero con arándanos frescos', 3.00),
        ('Galletas de Chispas', 'Galletas crujientes con chispas de chocolate', 2.50),
        ('Croissant', 'Croissant francés hojaldrado', 3.50),
        ('Cheesecake', 'Tarta de queso con base de galleta', 5.00),
        ('Brownie', 'Brownie de chocolate con nueces', 3.50),
        ('Donas Glaseadas', 'Donas esponjosas con glaseado', 2.00),
        ('Strudel de Manzana', 'Hojaldre relleno de manzana y canela', 4.00)
      `);
      console.log('✅ Datos iniciales de postres insertados');
    }
  } catch (err) {
    console.error('Error inicializando base de datos:', err);
  }
};

// Endpoints

// Listar todos los postres
app.get('/postres', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM postres ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener postres' });
  }
});

// Agregar postre
app.post('/postres', async (req, res) => {
  const { nombre, descripcion, precio } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO postres (nombre, descripcion, precio) VALUES ($1, $2, $3) RETURNING *',
      [nombre, descripcion, precio]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al agregar postre' });
  }
});

// Actualizar postre
app.put('/postres/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio } = req.body;
  try {
    const result = await pool.query(
      'UPDATE postres SET nombre = $1, descripcion = $2, precio = $3 WHERE id = $4 RETURNING *',
      [nombre, descripcion, precio, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Postre no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar postre' });
  }
});

// Eliminar postre
app.delete('/postres/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM postres WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Postre no encontrado' });
    }
    res.json({ message: 'Postre eliminado exitosamente', postre: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar postre' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'postres-acompañamientos' });
});

// Iniciar servidor
const startServer = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 Servicio de Postres corriendo en puerto ${PORT}`);
  });
};

startServer();