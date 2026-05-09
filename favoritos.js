// favoritos.js
class GestorFavoritos {
    constructor() {
        this.favoritos = this.cargarFavoritos();
        this.inicializar();
    }

    // Cargar favoritos desde localStorage
    cargarFavoritos() {
        try {
            const favoritosGuardados = localStorage.getItem('favoritos');
            return favoritosGuardados ? JSON.parse(favoritosGuardados) : [];
        } catch (error) {
            console.error('Error al cargar favoritos:', error);
            return [];
        }
    }

    // Guardar favoritos en localStorage
    guardarFavoritos() {
        try {
            localStorage.setItem('favoritos', JSON.stringify(this.favoritos));
        } catch (error) {
            console.error('Error al guardar favoritos:', error);
        }
    }

    // Inicializar la funcionalidad
    inicializar() {
        this.configurarBotonesFavoritos();
        this.actualizarContadorNav();
        
        // Si estamos en la página de favoritos, mostrar las recetas
        if (window.location.pathname.includes('favoritos.html')) {
            this.mostrarFavoritos();
            this.configurarLimpiarFavoritos();
        }
    }

    // Configurar todos los botones de favoritos
    configurarBotonesFavoritos() {
        const botonesFavoritos = document.querySelectorAll('.btn-favorito-grande');
        
        botonesFavoritos.forEach(boton => {
            // Actualizar apariencia del botón según si está en favoritos
            this.actualizarAparienciaBoton(boton);
            
            // Agregar evento click
            boton.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.alternarFavorito(boton);
            });
        });
    }

    // Alternar estado de favorito
    alternarFavorito(boton) {
        const recetaData = this.obtenerDatosReceta(boton);
        
        if (this.esFavorito(recetaData.id)) {
            this.quitarFavorito(recetaData.id);
            this.mostrarNotificacion('Receta eliminada de favoritos', 'eliminar');
        } else {
            this.agregarFavorito(recetaData);
            this.mostrarNotificacion('¡Receta guardada en favoritos!', 'agregar');
        }
        
        this.actualizarAparienciaBoton(boton);
        this.actualizarContadorNav();
        
        // Si estamos en la página de favoritos, actualizar la vista
        if (window.location.pathname.includes('favoritos.html')) {
            this.mostrarFavoritos();
        }
    }

    // Obtener datos de la receta desde el HTML
    obtenerDatosReceta(boton) {
        const tarjeta = boton.closest('.tarjeta-receta') || boton.closest('.contenedor-receta');
        
        if (tarjeta) {
            // Si estamos en una tarjeta de receta (página de recetas)
            const enlace = tarjeta.querySelector('a') || tarjeta.closest('a');
            const titulo = tarjeta.querySelector('h3')?.textContent || '';
            const tiempo = tarjeta.querySelector('p')?.textContent || '';
            const imagen = tarjeta.querySelector('img')?.src || '';
            
            return {
                id: boton.dataset.receta || this.generarId(titulo),
                titulo: titulo,
                tiempo: tiempo,
                imagen: imagen,
                enlace: enlace?.href || window.location.href
            };
        } else {
            // Si estamos en la página de detalles de receta
            const titulo = document.querySelector('h1')?.textContent || '';
            const tiempo = document.querySelector('.dato span:not(.icono-dato)')?.textContent || '';
            const imagen = document.querySelector('.imagen-receta img')?.src || '';
            
            return {
                id: boton.dataset.receta || this.generarId(titulo),
                titulo: titulo,
                tiempo: tiempo,
                imagen: imagen,
                enlace: window.location.href
            };
        }
    }

    // Generar ID único para la receta
    generarId(titulo) {
        return titulo.toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }

    // Verificar si una receta es favorita
    esFavorito(id) {
        return this.favoritos.some(fav => fav.id === id);
    }

    // Agregar receta a favoritos
    agregarFavorito(receta) {
        if (!this.esFavorito(receta.id)) {
            this.favoritos.push(receta);
            this.guardarFavoritos();
        }
    }

    // Quitar receta de favoritos
    quitarFavorito(id) {
        this.favoritos = this.favoritos.filter(fav => fav.id !== id);
        this.guardarFavoritos();
    }

    // Actualizar apariencia del botón
    actualizarAparienciaBoton(boton) {
        const recetaData = this.obtenerDatosReceta(boton);
        
        if (this.esFavorito(recetaData.id)) {
            boton.classList.add('favorito-activo');
            boton.textContent = '❤️';
            boton.style.color = '#ff6b6b';
        } else {
            boton.classList.remove('favorito-activo');
            boton.textContent = '🤍';
            boton.style.color = '#ccc';
        }
    }

    // Mostrar notificación
    mostrarNotificacion(mensaje, tipo) {
        // Crear elemento de notificación
        const notificacion = document.createElement('div');
        notificacion.className = `notificacion ${tipo}`;
        notificacion.textContent = mensaje;
        
        // Estilos CSS inline (puedes moverlos a tu archivo CSS)
        notificacion.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${tipo === 'agregar' ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            z-index: 1000;
            font-size: 14px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notificacion);
        
        // Eliminar después de 3 segundos
        setTimeout(() => {
            notificacion.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion);
                }
            }, 300);
        }, 3000);
    }

    // Actualizar contador en la navegación
    actualizarContadorNav() {
        const contador = document.getElementById('contador');
        if (contador) {
            contador.textContent = this.favoritos.length;
        }
    }

    // Mostrar favoritos en la página de favoritos
    mostrarFavoritos() {
        const gridFavoritos = document.getElementById('grid-favoritos');
        const mensajeVacio = document.getElementById('mensaje-vacio');
        
        if (!gridFavoritos) return;
        
        this.actualizarContadorNav();
        
        if (this.favoritos.length === 0) {
            mensajeVacio.style.display = 'block';
            gridFavoritos.style.display = 'none';
        } else {
            mensajeVacio.style.display = 'none';
            gridFavoritos.style.display = 'grid';
            
            gridFavoritos.innerHTML = this.favoritos.map(receta => `
                <div class="tarjeta-receta">
                    <img src="${receta.imagen}" alt="${receta.titulo}" />
                    <div class="info-receta">
                        <h3>${receta.titulo}</h3>
                        <p>${receta.tiempo}</p>
                        <button class="btn-favorito-grande favorito-activo" 
                                data-receta="${receta.id}" 
                                style="color: #ff6b6b;">❤️</button>
                    </div>
                    <div class="acciones-receta">
                        <a href="${receta.enlace}" class="btn-ver-receta">Ver Receta</a>
                    </div>
                </div>
            `).join('');
            
            // Reconfigurar botones de favoritos
            this.configurarBotonesFavoritos();
        }
    }

    // Configurar botón de limpiar favoritos
    configurarLimpiarFavoritos() {
        const btnLimpiar = document.getElementById('btn-limpiar');
        if (btnLimpiar) {
            btnLimpiar.addEventListener('click', () => {
                if (confirm('¿Estás seguro de que quieres eliminar todas las recetas favoritas?')) {
                    this.limpiarFavoritos();
                }
            });
        }
    }

    // Limpiar todos los favoritos
    limpiarFavoritos() {
        this.favoritos = [];
        this.guardarFavoritos();
        this.mostrarFavoritos();
        this.actualizarContadorNav();
        this.mostrarNotificacion('Todos los favoritos han sido eliminados', 'eliminar');
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new GestorFavoritos();
});

// Agregar estilos CSS para las animaciones
const estilosCSS = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .btn-favorito-grande {
        transition: all 0.3s ease;
        cursor: pointer;
        border: none;
        background: none;
        font-size: 1.5em;
    }
    
    .btn-favorito-grande:hover {
        transform: scale(1.1);
    }
    
    .acciones-receta {
        padding: 10px;
        text-align: center;
    }
    
    .btn-ver-receta {
        background: #4CAF50;
        color: white;
        padding: 8px 16px;
        text-decoration: none;
        border-radius: 4px;
        font-size: 14px;
    }
    
    .btn-ver-receta:hover {
        background: #45a049;
    }
`;

// Agregar estilos al head
const styleSheet = document.createElement('style');
styleSheet.textContent = estilosCSS;
document.head.appendChild(styleSheet);