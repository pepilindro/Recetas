// Clase para manejar el perfil del usuario
class UsuarioManager {
    constructor() {
        this.userData = this.cargarDatosUsuario();
        this.inicializar();
    }

    // Cargar datos del usuario desde localStorage
    cargarDatosUsuario() {
        const datos = localStorage.getItem('ximkha-usuario');
        return datos ? JSON.parse(datos) : {
            nombre: 'Usuario Anónimo',
            email: 'usuario@example.com',
            telefono: '',
            fechaNacimiento: '',
            bio: '',
            fechaRegistro: new Date().toLocaleDateString(),
            avatar: 'https://via.placeholder.com/150x150/667eea/ffffff?text=👤',
            recetasCocinadas: 0,
            tiempoCocina: 0,
            preferencias: {
                notificaciones: true,
                newsletter: false,
                temaOscuro: false
            }
        };
    }

    // Guardar datos del usuario
    guardarDatosUsuario() {
        localStorage.setItem('ximkha-usuario', JSON.stringify(this.userData));
    }

    // Inicializar la página
    inicializar() {
        this.cargarDatosEnPagina();
        this.configurarEventos();
        this.actualizarEstadisticas();
    }

    // Cargar datos en la página
    cargarDatosEnPagina() {
        document.getElementById('nombre-usuario').textContent = this.userData.nombre;
        document.getElementById('email-usuario').textContent = this.userData.email;
        document.getElementById('fecha-registro').textContent = this.userData.fechaRegistro;
        document.getElementById('avatar-imagen').src = this.userData.avatar;

        // Cargar datos en el formulario
        document.getElementById('nombre').value = this.userData.nombre;
        document.getElementById('email').value = this.userData.email;
        document.getElementById('telefono').value = this.userData.telefono;
        document.getElementById('fecha-nacimiento').value = this.userData.fechaNacimiento;
        document.getElementById('bio').value = this.userData.bio;

        // Cargar preferencias
        document.getElementById('notificaciones').checked = this.userData.preferencias.notificaciones;
        document.getElementById('newsletter').checked = this.userData.preferencias.newsletter;
        document.getElementById('tema-oscuro').checked = this.userData.preferencias.temaOscuro;
    }

    // Configurar eventos
    configurarEventos() {
        // Formulario de perfil
        document.getElementById('form-perfil').addEventListener('submit', (e) => {
            e.preventDefault();
            this.guardarPerfil();
        });

        // Botón cancelar
        document.getElementById('btn-cancelar').addEventListener('click', () => {
            this.cargarDatosEnPagina();
        });

        // Cambiar avatar
        document.getElementById('btn-cambiar-avatar').addEventListener('click', () => {
            this.cambiarAvatar();
        });

        // Preferencias
        document.getElementById('notificaciones').addEventListener('change', (e) => {
            this.userData.preferencias.notificaciones = e.target.checked;
            this.guardarDatosUsuario();
        });

        document.getElementById('newsletter').addEventListener('change', (e) => {
            this.userData.preferencias.newsletter = e.target.checked;
            this.guardarDatosUsuario();
        });

        document.getElementById('tema-oscuro').addEventListener('change', (e) => {
            this.userData.preferencias.temaOscuro = e.target.checked;
            this.guardarDatosUsuario();
            this.aplicarTema();
        });

        // Botones de cuenta
        document.querySelector('.btn-cambiar-password').addEventListener('click', () => {
            this.cambiarPassword();
        });

        document.querySelector('.btn-exportar-datos').addEventListener('click', () => {
            this.exportarDatos();
        });

        document.querySelector('.btn-eliminar-cuenta').addEventListener('click', () => {
            this.eliminarCuenta();
        });
    }

    // Guardar perfil
    guardarPerfil() {
        const formData = new FormData(document.getElementById('form-perfil'));
        
        this.userData.nombre = formData.get('nombre');
        this.userData.email = formData.get('email');
        this.userData.telefono = formData.get('telefono');
        this.userData.fechaNacimiento = formData.get('fecha-nacimiento');
        this.userData.bio = formData.get('bio');

        this.guardarDatosUsuario();
        this.cargarDatosEnPagina();
        
        this.mostrarNotificacion('Perfil actualizado correctamente', 'success');
    }

    // Cambiar avatar
    cambiarAvatar() {
        const avatares = [
            'https://via.placeholder.com/150x150/667eea/ffffff?text=👤',
            'https://via.placeholder.com/150x150/f093fb/ffffff?text=👨',
            'https://via.placeholder.com/150x150/43e97b/ffffff?text=👩',
            'https://via.placeholder.com/150x150/f6d365/ffffff?text=🧑',
            'https://via.placeholder.com/150x150/89f7fe/ffffff?text=👶'
        ];

        const avatarActual = avatares.indexOf(this.userData.avatar);
        const nuevoAvatar = avatares[(avatarActual + 1) % avatares.length];
        
        this.userData.avatar = nuevoAvatar;
        this.guardarDatosUsuario();
        document.getElementById('avatar-imagen').src = nuevoAvatar;
    }

    // Actualizar estadísticas
    actualizarEstadisticas() {
        // Obtener favoritos
        const favoritos = JSON.parse(localStorage.getItem('ximkha-favoritos') || '[]');
        document.getElementById('total-favoritos').textContent = favoritos.length;
        
        // Estadísticas simuladas (en una app real vendrían de la base de datos)
        document.getElementById('recetas-cocinadas').textContent = this.userData.recetasCocinadas;
        document.getElementById('tiempo-cocina').textContent = this.userData.tiempoCocina;
    }

    // Aplicar tema
    aplicarTema() {
        if (this.userData.preferencias.temaOscuro) {
            document.body.classList.add('tema-oscuro');
        } else {
            document.body.classList.remove('tema-oscuro');
        }
    }

    // Cambiar contraseña
    cambiarPassword() {
        const nuevaPassword = prompt('Ingresa tu nueva contraseña:');
        if (nuevaPassword) {
            this.mostrarNotificacion('Contraseña actualizada correctamente', 'success');
        }
    }

    // Exportar datos
    exportarDatos() {
        const datos = {
            usuario: this.userData,
            favoritos: JSON.parse(localStorage.getItem('ximkha-favoritos') || '[]')
        };
        
        const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mis-datos-ximkha.json';
        a.click();
        URL.revokeObjectURL(url);
        
        this.mostrarNotificacion('Datos exportados correctamente', 'success');
    }

    // Eliminar cuenta
    eliminarCuenta() {
        if (confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
            if (confirm('Esta acción eliminará todos tus datos permanentemente. ¿Continuar?')) {
                localStorage.removeItem('ximkha-usuario');
                localStorage.removeItem('ximkha-favoritos');
                window.location.href = 'index.html';
            }
        }
    }

    // Mostrar notificación
    mostrarNotificacion(mensaje, tipo) {
        const notificacion = document.createElement('div');
        notificacion.className = `notificacion ${tipo}`;
        notificacion.textContent = mensaje;
        
        document.body.appendChild(notificacion);
        
        setTimeout(() => {
            notificacion.classList.add('visible');
        }, 100);
        
        setTimeout(() => {
            notificacion.classList.remove('visible');
            setTimeout(() => {
                document.body.removeChild(notificacion);
            }, 300);
        }, 3000);
    }
}

// Inicializar cuando la página carga
document.addEventListener('DOMContentLoaded', () => {
    new UsuarioManager();
});