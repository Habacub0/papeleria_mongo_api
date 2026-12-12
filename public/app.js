const API = '/api';
const $ = id => document.getElementById(id);
let token = sessionStorage.getItem('token') || '';


// Enviar peticiones a la API y leer su respuesta.
async function api(ruta, opciones = {}) {
  const headers = opciones.body instanceof FormData
    ? {}
    : { 'Content-Type': 'application/json' };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(API + ruta, { ...opciones, headers });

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
function llenarOpcionesVenta(id, registros, textoInicial) {
  const select = $(id);
  const valorAnterior = select.value;
  select.replaceChildren(new Option(textoInicial, ''));

  for (const registro of registros) {
    select.add(new Option(registro.nombre, registro._id));
  }

  if (registros.some(registro => registro._id === valorAnterior)) {
    select.value = valorAnterior;
  }
}

async function cargarProductosVenta() {
  const { datos } = await api('/productos');
  const disponibles = datos.filter(producto => producto.stock > 0);
  llenarOpcionesVenta('ventaProducto', disponibles, 'Selecciona un producto');
}

async function cargarOpcionesVenta() {
  const { datos } = await api('/clientes');
  llenarOpcionesVenta('ventaCliente', datos, 'Selecciona un cliente');
  await cargarProductosVenta();
}
async function actualizarInventario() {
  await cargarProductos();

  if (token) {
    await cargarProductosVenta();
  }
}

$('formVenta').addEventListener('submit', async evento => {
  evento.preventDefault();

  const boton = evento.currentTarget.querySelector('button[type="submit"]');
  boton.disabled = true;

  try {
    const { datos: venta } = await api('/ventas', {
      method: 'POST',
      body: JSON.stringify({
        cliente_id: $('ventaCliente').value,
        items: [{
          producto_id: $('ventaProducto').value,
          cantidad: Number($('ventaCantidad').value)
        }]
      })
    });

    $('ventaCantidad').value = '1';
    mensaje(`Venta registrada. Total Q ${venta.total.toFixed(2)}`);

    await actualizarInventario().catch(() => {
      mensaje('Venta registrada. Recarga la página para ver el stock actualizado.', true);
    });
  } catch (error) {
    mensaje(error.message, true);
  } finally {
    boton.disabled = false;
  }
});
function mostrarSesion() {
  const haySesion = Boolean(token);
  $('panelVenta').hidden = !haySesion;

  if (haySesion) {
    cargarOpcionesVenta().catch(error => mensaje(error.message, true));
  }

  $('formLogin').hidden = haySesion;
  $('bienvenida').hidden = !haySesion;
  $('salir').hidden = !haySesion;
  $('bienvenida').textContent = haySesion
    ? `Hola, ${sessionStorage.getItem('nombre')}`
    : '';
}

$('formLogin').addEventListener('submit', async evento => {
  evento.preventDefault();

  try {
    const respuesta = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: $('email').value,
        password: $('password').value
      })
    });

    token = respuesta.token;
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('nombre', `${respuesta.usuario.nombre} (${respuesta.usuario.rol})`);
    $('formLogin').reset();
    mostrarSesion();
  } catch (error) {
    mensaje(error.message, true);
  }
});

$('salir').addEventListener('click', () => {
  token = '';
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('nombre');
  mostrarSesion();
});

mostrarSesion();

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
      <td>
        ${producto.imagen
       ? `<img src="${escapar(producto.imagen)}" alt="${escapar(producto.nombre)}">`
        : '—'}
      </td>
      <td>${escapar(producto.codigo)}</td>
      <td>${escapar(producto.nombre)}</td>
      <td>${escapar(producto.categoria_id?.nombre)}</td>
      <td>Q ${producto.precio.toFixed(2)}</td>
      <td>${producto.stock}</td>
      <td class="acciones">
        <button onclick="editar('${producto._id}')">Editar</button>
        <button onclick="eliminar('${producto._id}')">Eliminar</button>
      </td>
      <td>
        <label class="subir">
        Imagen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onchange="subirImagen('${producto._id}', this)"
        >
      </label>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="7">Sin productos</td></tr>';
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
async function subirImagen(id, input) {
  const archivo = input.files[0];
  if (!archivo) return;

  const datos = new FormData();
  datos.append('imagen', archivo);

  try {
    await api(`/productos/${id}/imagen`, {
      method: 'POST',
      body: datos
    });

    mensaje('Imagen subida');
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