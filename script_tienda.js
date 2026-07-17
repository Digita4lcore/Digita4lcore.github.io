const productos = [
    {
        id: 1,
        nombre: "Skins",
        descripcion : "Compra skins para tu ruleta.",
        precio: 200,
        imagen: "imagenes/dos.jfif"
    },
    {
        id: 2,
        nombre: "Pase ultra",
        descripcion : "Desloquea los anuncios.",
        precio: 150,
        imagen: "imagenes/uno.jfif"
    },
    {
        id: 3,
        nombre: "Snack favorito",
        descripcion : "Una recompensa deliciosa para recargar tus energías(disminuye el tiempo de espera).",
        precio: 5000,
        imagen: "imagenes/tres.jfif"
    }
];

let monedas = localStorage.getItem("monedas") === null ? 1000 : Number(localStorage.getItem("monedas"));

const contenedor = document.getElementById("productos");
const marcadorMonedas = document.getElementById("saldo-monedas");

let bsModalConfirmar;
let bsModalError;

let productoSeleccionado = null;

function actualizarNavbar() {
    if (marcadorMonedas) {
        marcadorMonedas.innerHTML = `🪙 ${monedas} Monedas`;
    }
}

productos.forEach(producto => {
    contenedor.innerHTML += `
        <div class="col-md-6 col-lg-4" id="card-producto-${producto.id}">
            <div class="card h-100 shadow transition-card">
                <img src="${producto.imagen}" class="card-img-top p-3" alt="${producto.nombre}">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">${producto.nombre}</h5>
                    <p class="card-text text-muted small">${producto.descripcion}</p>
                    <h4 class="text-warning fw-bold mt-auto mb-3">🪙 ${producto.precio}</h4>
                    
                    <button class="btn btn-success" onclick="intentarCompra(${producto.id})">
                        Comprar
                    </button>
                </div>
            </div>
        </div>
    `;
});

function intentarCompra(id) {
    const producto = productos.find(p => p.id === id);
    if (!producto) return;

    const tarjetaInterna = document.getElementById(`card-producto-${id}`).querySelector('.card');

    if (monedas >= producto.precio) {
        productoSeleccionado = producto;

        document.getElementById("texto-confirmacion-nombre").innerText = `¿Quieres adquirir "${producto.nombre}"?`;
        document.getElementById("texto-confirmacion-precio").innerText = `Se descontarán 🪙 ${producto.precio} de tu cuenta.`;

        bsModalConfirmar.show();
    } else {
        const faltantes = producto.precio - monedas;
        document.getElementById("texto-error-mensaje").innerText = `Te faltan 🪙 ${faltantes} monedas para comprar este artículo.`;

        tarjetaInterna.classList.add('compra-error');
        setTimeout(() => tarjetaInterna.classList.remove('compra-error'), 400);

        bsModalError.show();
    }
}

function ejecutarCompra() {
    if (!productoSeleccionado) return;

    const id = productoSeleccionado.id;
    const precio = productoSeleccionado.precio;
    const tarjetaInterna = document.getElementById(`card-producto-${id}`).querySelector('.card');

    monedas -= precio;
    localStorage.setItem("monedas", monedas);
    actualizarNavbar();

    bsModalConfirmar.hide();

    tarjetaInterna.classList.add('compra-exito');
    setTimeout(() => tarjetaInterna.classList.remove('compra-exito'), 500);

    productoSeleccionado = null;
}

document.addEventListener("DOMContentLoaded", () => {
    actualizarNavbar();

    bsModalConfirmar = new bootstrap.Modal(document.getElementById('modalConfirmar'));
    bsModalError = new bootstrap.Modal(document.getElementById('modalError'));

    document.getElementById("btn-confirmar-pago").addEventListener("click", ejecutarCompra);
});