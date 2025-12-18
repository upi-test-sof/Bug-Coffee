// Configuración de URLs de microservicios
const API_URLS = {
    inventario: 'http://localhost:3010',
    bebidas: 'http://localhost:3020',
    trabajadores: 'http://localhost:3030',
    postres: 'http://localhost:3040'
};

let editMode = {
    inventario: false, bebidas: false, trabajadores: false, postres: false
};

document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    loadAllData();
});

function setupTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            showTab(tabName);
        });
    });
}

function showTab(tabName) {
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

function loadAllData() {
    loadInventario();
    loadBebidas();
    loadTrabajadores();
    loadPostres();
}

// --- FUNCIONES GENÉRICAS DE UI ---
function showAddForm(section) {
    const form = document.getElementById(`${section}-form`);
    const title = document.getElementById(`${section}-form-title`);
    form.style.display = 'block';
    const names = {inventario: 'Producto', bebidas: 'Bebida', trabajadores: 'Trabajador', postres: 'Postre'};
    title.textContent = `Agregar ${names[section]}`;
    editMode[section] = false;
    document.getElementById(`${section}-form-element`).reset();
    document.getElementById(`${section}-id`).value = '';
}

function cancelForm(section) {
    document.getElementById(`${section}-form`).style.display = 'none';
    editMode[section] = false;
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    setTimeout(() => notification.classList.remove('show'), 3000);
}

// --- LÓGICA DE INVENTARIO ---
async function loadInventario() {
    try {
        const response = await fetch(`${API_URLS.inventario}/productos`);
        const data = await response.json();
        const tbody = document.getElementById('inventario-data');
        tbody.innerHTML = data.map(item => `
            <tr>
                <td>${item.id}</td>
                <td>${item.nombre}</td>
                <td>${item.cantidad}</td>
                <td>${item.unidad}</td>
                <td>
                    <button class="btn btn-edit" onclick="editInventario(${item.id})">✏️</button>
                    <button class="btn btn-delete" onclick="deleteInventario(${item.id})">🗑️</button>
                </td>
            </tr>
        `).join('');
    } catch (e) { showNotification('Error en Inventario', 'error'); }
}

async function handleInventarioSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('inventario-id').value;
    const data = {
        nombre: document.getElementById('inventario-nombre').value,
        cantidad: parseInt(document.getElementById('inventario-cantidad').value),
        unidad: document.getElementById('inventario-unidad').value
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URLS.inventario}/productos/${id}` : `${API_URLS.inventario}/productos`;

    try {
        const res = await fetch(url, {
            method,
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        if(res.ok) {
            showNotification(id ? 'Actualizado' : 'Agregado', 'success');
            cancelForm('inventario');
            loadInventario();
        }
    } catch (e) { showNotification('Error al guardar', 'error'); }
}

async function editInventario(id) {
    const res = await fetch(`${API_URLS.inventario}/productos`);
    const data = await res.json();
    const item = data.find(p => p.id === id);
    if(item) {
        document.getElementById('inventario-id').value = item.id;
        document.getElementById('inventario-nombre').value = item.nombre;
        document.getElementById('inventario-cantidad').value = item.cantidad;
        document.getElementById('inventario-unidad').value = item.unidad;
        document.getElementById('inventario-form-title').textContent = 'Editar Producto';
        document.getElementById('inventario-form').style.display = 'block';
    }
}

async function deleteInventario(id) {
    if(!confirm('¿Eliminar?')) return;
    await fetch(`${API_URLS.inventario}/productos/${id}`, {method: 'DELETE'});
    loadInventario();
}

// --- LÓGICA DE BEBIDAS ---
async function loadBebidas() {
    try {
        const response = await fetch(`${API_URLS.bebidas}/bebidas`);
        const data = await response.json();
        document.getElementById('bebidas-data').innerHTML = data.map(item => `
            <tr>
                <td>${item.id}</td>
                <td>${item.nombre}</td>
                <td>${item.descripcion || '-'}</td>
                <td>$${parseFloat(item.precio).toFixed(2)}</td>
                <td>
                    <button class="btn btn-edit" onclick="editBebida(${item.id})">✏️</button>
                    <button class="btn btn-delete" onclick="deleteBebida(${item.id})">🗑️</button>
                </td>
            </tr>
        `).join('');
    } catch (e) { console.error(e); }
}

async function handleBebidasSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('bebidas-id').value;
    const data = {
        nombre: document.getElementById('bebidas-nombre').value,
        descripcion: document.getElementById('bebidas-descripcion').value,
        precio: parseFloat(document.getElementById('bebidas-precio').value)
    };
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URLS.bebidas}/bebidas/${id}` : `${API_URLS.bebidas}/bebidas`;
    await fetch(url, { method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
    cancelForm('bebidas'); loadBebidas();
}

async function editBebida(id) {
    const res = await fetch(`${API_URLS.bebidas}/bebidas`);
    const data = await res.json();
    const item = data.find(p => p.id === id);
    document.getElementById('bebidas-id').value = item.id;
    document.getElementById('bebidas-nombre').value = item.nombre;
    document.getElementById('bebidas-descripcion').value = item.descripcion;
    document.getElementById('bebidas-precio').value = item.precio;
    document.getElementById('bebidas-form').style.display = 'block';
}

async function deleteBebida(id) {
    if(confirm('¿Eliminar?')) {
        await fetch(`${API_URLS.bebidas}/bebidas/${id}`, {method: 'DELETE'});
        loadBebidas();
    }
}

// --- LÓGICA DE TRABAJADORES ---
async function loadTrabajadores() {
    const response = await fetch(`${API_URLS.trabajadores}/trabajadores`);
    const data = await response.json();
    document.getElementById('trabajadores-data').innerHTML = data.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.nombre}</td>
            <td>${item.rol}</td>
            <td>
                <button class="btn btn-edit" onclick="editTrabajador(${item.id})">✏️</button>
                <button class="btn btn-delete" onclick="deleteTrabajador(${item.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

async function handleTrabajadoresSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('trabajadores-id').value;
    const data = {
        nombre: document.getElementById('trabajadores-nombre').value,
        rol: document.getElementById('trabajadores-rol').value
    };
    const method = id ? 'PUT' : 'POST';
    await fetch(id ? `${API_URLS.trabajadores}/trabajadores/${id}` : `${API_URLS.trabajadores}/trabajadores`, {
        method, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)
    });
    cancelForm('trabajadores'); loadTrabajadores();
}

async function editTrabajador(id) {
    const res = await fetch(`${API_URLS.trabajadores}/trabajadores`);
    const data = await res.json();
    const item = data.find(p => p.id === id);
    document.getElementById('trabajadores-id').value = item.id;
    document.getElementById('trabajadores-nombre').value = item.nombre;
    document.getElementById('trabajadores-rol').value = item.rol;
    document.getElementById('trabajadores-form').style.display = 'block';
}

async function deleteTrabajador(id) {
    await fetch(`${API_URLS.trabajadores}/trabajadores/${id}`, {method: 'DELETE'});
    loadTrabajadores();
}

// --- LÓGICA DE POSTRES ---
async function loadPostres() {
    const response = await fetch(`${API_URLS.postres}/postres`);
    const data = await response.json();
    document.getElementById('postres-data').innerHTML = data.map(item => `
        <tr>
            <td>${item.id}</td>
            <td>${item.nombre}</td>
            <td>${item.descripcion || '-'}</td>
            <td>$${parseFloat(item.precio).toFixed(2)}</td>
            <td>
                <button class="btn btn-edit" onclick="editPostre(${item.id})">✏️</button>
                <button class="btn btn-delete" onclick="deletePostre(${item.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

async function handlePostresSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('postres-id').value;
    const data = {
        nombre: document.getElementById('postres-nombre').value,
        descripcion: document.getElementById('postres-descripcion').value,
        precio: parseFloat(document.getElementById('postres-precio').value)
    };
    await fetch(id ? `${API_URLS.postres}/postres/${id}` : `${API_URLS.postres}/postres`, {
        method: id ? 'PUT' : 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    cancelForm('postres'); loadPostres();
}

async function editPostre(id) {
    const res = await fetch(`${API_URLS.postres}/postres`);
    const data = await res.json();
    const item = data.find(p => p.id === id);
    document.getElementById('postres-id').value = item.id;
    document.getElementById('postres-nombre').value = item.nombre;
    document.getElementById('postres-descripcion').value = item.descripcion;
    document.getElementById('postres-precio').value = item.precio;
    document.getElementById('postres-form').style.display = 'block';
}

async function deletePostre(id) {
    await fetch(`${API_URLS.postres}/postres/${id}`, {method: 'DELETE'});
    loadPostres();
}