const API_KEY = 'khgyrzSGm5MhaZRgDZQh1TfWLmarIY6hbcv2cZZE';
const URL_BASE = 'https://api.nasa.gov/planetary/apod';
let datosActuales = null;
const entradaFecha = document.getElementById('entrada-fecha');
const botonBuscar = document.getElementById('boton-buscar');
const visorContenido = document.getElementById('visor-contenido');
const contenedorFavoritos = document.getElementById('contenedor-favoritos');
const btnBorrarTodo = document.getElementById('btn-borrar-todo');

document.addEventListener('DOMContentLoaded', () => {
    configurarFechaMaxima();
    cargarFavoritos();
    buscarImagenNasa('');
});

botonBuscar.addEventListener('click', () => {
    let fechaElegida = entradaFecha.value;
    if (fechaElegida !== '') {
        buscarImagenNasa(fechaElegida);
    } else {
        alert("Por favor, selecciona una fecha primero.");
    }
});

btnBorrarTodo.addEventListener('click', () => {
    let confirmar = confirm("¿Estás seguro de que deseas eliminar todos tus favoritos?");
    if (confirmar) {
        localStorage.removeItem('misFavoritosNasa'); // Borrar de memoria
        cargarFavoritos(); // Refrescar la pantalla
    }
});

function configurarFechaMaxima() {
    let hoy = new Date().toISOString().split('T')[0];
    entradaFecha.max = hoy;
    entradaFecha.value = hoy;
}

async function buscarImagenNasa(fecha) {
    try {
        // Mostrar estado de carga usando una clase CSS
        visorContenido.innerHTML = '<div class="cargando"><p>📡 Conectando con el centro espacial...</p></div>';

        let urlCompleta = `${URL_BASE}?api_key=${API_KEY}`;
        if (fecha !== '') {
            urlCompleta += `&date=${fecha}`;
        }

        const respuesta = await fetch(urlCompleta);
        const datos = await respuesta.json();

        datosActuales = datos;
        mostrarDatosEnPantalla(datos);

    } catch (error) {
        console.error("Hubo un error:", error);
        visorContenido.innerHTML = '<div class="cargando"><p style="color: #ef4444;">❌ Error de conexión con la NASA.</p></div>';
    }
}

function mostrarDatosEnPantalla(datos) {
    // Definir si inyectamos una etiqueta <img> o un <iframe>
    let elementoMultimedia = '';
    if (datos.media_type === 'video') {
        // Usamos la nueva clase "multimedia-nasa" y le damos un height fijo al video
        elementoMultimedia = `<iframe src="${datos.url}" class="multimedia-nasa" style="height: 480px;" allowfullscreen></iframe>`;
    } else {
        elementoMultimedia = `<img src="${datos.url}" alt="${datos.title}" class="multimedia-nasa">`;
    }

    // Dibujar toda la tarjeta completa usando las clases CSS nuevas
    visorContenido.innerHTML = `
        <div class="cabecera-imagen">
            <div>
                <h2>${datos.title}</h2>
                <span class="fecha-etiqueta">Fecha de captura: ${datos.date}</span>
            </div>
            <button id="btn-guardar-fav" class="btn-guardar">⭐ Guardar</button>
        </div>
        
        ${elementoMultimedia}
        
        <div class="descripcion-caja">
            <p>${datos.explanation}</p>
        </div>
    `;
    document.getElementById('btn-guardar-fav').addEventListener('click', guardarFavorito);
}


function guardarFavorito() {
    if (!datosActuales) return;

    let favoritos = JSON.parse(localStorage.getItem('misFavoritosNasa')) || [];
    let yaExiste = favoritos.find(item => item.fecha === datosActuales.date);

    if (!yaExiste) {
        favoritos.push({
            fecha: datosActuales.date,
            titulo: datosActuales.title
        });
        localStorage.setItem('misFavoritosNasa', JSON.stringify(favoritos));
        cargarFavoritos();
        alert('¡Imagen guardada exitosamente en favoritos!');
    } else {
        alert('Esta imagen ya la habías guardado previamente.');
    }
}

function cargarFavoritos() {
    let favoritos = JSON.parse(localStorage.getItem('misFavoritosNasa')) || [];
    contenedorFavoritos.innerHTML = ''; 

    if (favoritos.length === 0) {
        contenedorFavoritos.innerHTML = '<p class="vacio">Aún no tienes favoritos guardados.</p>';
        return;
    }

    favoritos.forEach(item => {
        let caja = document.createElement('div');
        caja.className = 'item-favorito'; // Usamos la nueva clase de CSS
        
        caja.innerHTML = `
            <span class="fav-titulo">${item.titulo}</span>
            <span class="fav-fecha">${item.fecha}</span>
        `;
        
        // Al hacer clic, buscar esa imagen y subir la pantalla arriba suavemente
        caja.addEventListener('click', () => {
            entradaFecha.value = item.fecha;
            buscarImagenNasa(item.fecha);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        contenedorFavoritos.appendChild(caja);
    });
}