const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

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
      CREATE TABLE IF NOT EXISTS inventario (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        cantidad INTEGER NOT NULL DEFAULT 0,
        unidad VARCHAR(50) NOT NULL
      )
    `);
    
    const result = await pool.query('SELECT COUNT(*) FROM inventario');
    if (parseInt(result.rows[0].count) === 0) {
      await pool.query(`
        INSERT INTO inventario (nombre, cantidad, unidad) VALUES
        ('Azúcar', 50, 'kg'),
        ('Café', 100, 'kg'),
        ('Bolsas', 500, 'unidades'),
        ('Vasos', 1000, 'unidades'),
        ('Leche', 80, 'litros'),
        ('Crema', 30, 'litros'),
        ('Chocolate', 25, 'kg')
      `);
      console.log('✅ Datos iniciales de inventario insertados');
    }
  } catch (err) {
    console.error('Error inicializando base de datos:', err);
  }
};

// Endpoints

// Listar todos los productos
app.get('/productos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM inventario ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// Agregar producto
app.post('/productos', async (req, res) => {
  const { nombre, cantidad, unidad } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO inventario (nombre, cantidad, unidad) VALUES ($1, $2, $3) RETURNING *',
      [nombre, cantidad, unidad]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al agregar producto' });
  }
});

// Actualizar producto
app.put('/productos/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, cantidad, unidad } = req.body;
  try {
    const result = await pool.query(
      'UPDATE inventario SET nombre = $1, cantidad = $2, unidad = $3 WHERE id = $4 RETURNING *',
      [nombre, cantidad, unidad, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

// Eliminar producto
app.delete('/productos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM inventario WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ message: 'Producto eliminado exitosamente', producto: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'inventario-almacen' });
});

// Iniciar servidor
const startServer = async () => {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 Servicio de Inventario corriendo en puerto ${PORT}`);
  });
};

startServer();