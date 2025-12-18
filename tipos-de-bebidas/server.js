const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3002;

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
      CREATE TABLE IF NOT EXISTS bebidas (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        descripcion TEXT,
        precio DECIMAL(10, 2) NOT NULL
      )
    `);
    
    const result = await pool.query('SELECT COUNT(*) FROM bebidas');
    if (parseInt(result.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO bebidas (nombre, descripcion, precio) VALUES
        ('Capuchino', 'Café expreso con leche espumada y cacao', 4.50),
        ('Americano', 'Expreso con agua caliente', 3.50),
        ('Moca', 'Café con chocolate y leche', 5.00),
        ('Expreso', 'Café concentrado italiano', 3.00),
        ('Latte', 'Café con abundante leche', 4.50),
        ('Frappé', 'Café helado batido', 5.50),
        ('Macchiato', 'Expreso con una mancha de leche', 4.00),
        ('Mocha Blanco', 'Café con chocolate blanco', 5.50),
        ('Caramelo Macchiato', 'Latte con caramelo', 5.00),
        ('Flat White', 'Expreso con microespuma de leche', 4.50),
        ('Cortado', 'Expreso con un toque de leche', 3.50),
        ('Affogato', 'Expreso sobre helado de vainilla', 6.00)
      `);
      console.log('✅ Datos iniciales de bebidas insertados');
    }
  } catch (err) {
    console.error('Error inicializando base de datos:', err);
  }
};

// Endpoints

// Listar todas las bebidas
app.get('/bebidas', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bebidas ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener bebidas' });
  }
});

// Agregar bebida
app.post('/bebidas', async (req, res) => {
  const { nombre, descripcion, precio } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO bebidas (nombre, descripcion, precio) VALUES ($1, $2, $3) RETURNING *',
      [nombre, descripcion, precio]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al agregar bebida' });
  }
});

// Actualizar bebida
app.put('/bebidas/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, precio } = req.body;
  try {
    const result = await pool.query(
      'UPDATE bebidas SET nombre = $1, descripcion = $2, precio = $3 WHERE id = $4 RETURNING *',
      [nombre, descripcion, precio, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bebida no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar bebida' });
  }
});

// Eliminar bebida
app.delete('/bebidas/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM bebidas WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bebida no encontrada' });
    }
    res.json({ message: 'Bebida eliminada exitosamente', bebida: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar bebida' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'tipos-de-bebidas' });
});

// Iniciar servidor
const startServer = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 Servicio de Bebidas corriendo en puerto ${PORT}`);
  });
};

startServer();