const API = '/api';
const $ = id => document.getElementById(id);

// Enviar peticiones a la API y leer su respuesta.
async function api(ruta, opciones = {}) {
  const respuesta = await fetch(API + ruta, {
    ...opciones,
    headers: { 'Content-Type': 'application/json' }
  });

  if (respuesta.status === 204) return null;

  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.detalles ? datos.detalles.join(', ') : datos.error);
  }

  return datos;
}

function mensaje(texto, error = false) {
  $('mensaje').textContent = texto;
  $('mensaje').className = error ? 'error' : 'ok';

  setTimeout(() => {
    $('mensaje').textContent = '';
  }, 4000);
}

// Mostrar los nombres y códigos como texto dentro del HTML.
function escapar(texto) {
  const entidades = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  return String(texto ?? '').replace(/[&<>"']/g, caracter => entidades[caracter]);
}

async function cargarCategorias() {
  const { datos } = await api('/categorias');

  $('categoria').innerHTML = '<option value="">Categoría...</option>' +
    datos.map(categoria =>
      `<option value="${categoria._id}">${escapar(categoria.nombre)}</option>`
    ).join('');
}

async function cargarProductos() {
  const busqueda = $('buscar').value.trim();
  const filtro = busqueda ? `?q=${encodeURIComponent(busqueda)}` : '';
  const { datos } = await api('/productos' + filtro);

  $('tabla').innerHTML = datos.map(producto => `
    <tr>
      <td>${escapar(producto.codigo)}</td>
      <td>${escapar(producto.nombre)}</td>
      <td>${escapar(producto.categoria_id?.nombre)}</td>
      <td>Q ${producto.precio.toFixed(2)}</td>
      <td>${producto.stock}</td>
      <td class="acciones">
        <button onclick="editar('${producto._id}')">Editar</button>
        <button onclick="eliminar('${producto._id}')">Eliminar</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="6">Sin productos</td></tr>';
}

// Crear con POST o actualizar con PUT según el ID del formulario.
$('formProducto').addEventListener('submit', async evento => {
  evento.preventDefault();

  const id = $('id').value;
  const cuerpo = {
    codigo: $('codigo').value,
    nombre: $('nombre').value,
    precio: Number($('precio').value),
    stock: Number($('stock').value),
    categoria_id: $('categoria').value
  };

  try {
    await api(id ? `/productos/${id}` : '/productos', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(cuerpo)
    });

    mensaje(id ? 'Producto actualizado' : 'Producto creado');
    limpiar();
    await cargarProductos();
  } catch (error) {
    mensaje(error.message, true);
  }
});

async function editar(id) {
  const { datos: producto } = await api(`/productos/${id}`);

  $('id').value = producto._id;
  $('codigo').value = producto.codigo;
  $('nombre').value = producto.nombre;
  $('precio').value = producto.precio;
  $('stock').value = producto.stock;
  $('categoria').value = producto.categoria_id?._id || '';
  $('tituloForm').textContent = 'Editar producto';
}

async function eliminar(id) {
  if (!confirm('¿Eliminar este producto?')) return;

  try {
    await api(`/productos/${id}`, { method: 'DELETE' });
    mensaje('Producto eliminado');
    await cargarProductos();
  } catch (error) {
    mensaje(error.message, true);
  }
}

function limpiar() {
  $('formProducto').reset();
  $('id').value = '';
  $('tituloForm').textContent = 'Nuevo producto';
}

$('cancelar').addEventListener('click', limpiar);
$('buscar').addEventListener('input', cargarProductos);

cargarCategorias()
  .then(cargarProductos)
  .catch(error => mensaje('No se pudo conectar con la API: ' + error.message, true));