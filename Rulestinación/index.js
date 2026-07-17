const canvas = document.getElementById("canvas-ruleta");
const ctx = canvas.getContext("2d");
const btnAgregar = document.getElementById("btn-agregar");
const btnGirar = document.getElementById("btn-girar");
const inputTarea = document.getElementById("input-tarea");
const selectPrioridad = document.getElementById("select-prioridad");
const listaTareasUI = document.getElementById("lista-tareas");

// Aquí guardaremos los objetos reales de las tareas
let listaTareas = []; 
// Aquí guardaremos la lista expandida según sus boletos (para la ruleta)
let rebanadas = []; 

let anguloActual = 0;
let estaGirando = false;

// Paleta de colores para las rebanadas
const colores = ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#FF9F40"];

// 1. Registrar Tarea y recalcular la estructura
btnAgregar.addEventListener("click", () => {
    const texto = inputTarea.value.trim();
    const boletos = parseInt(selectPrioridad.value);

    if (texto === "") return;

    listaTareas.push({ texto, boletos });
    actualizarEstructura();
    inputTarea.value = "";
});

function actualizarEstructura() {
    rebanadas = [];
    listaTareasUI.innerHTML = "";

    // Reconstruir la lista expandida basada en la prioridad
    listaTareas.forEach((tarea, index) => {
        // Agregar a la interfaz visual
        const li = document.createElement("li");
        li.textContent = `${tarea.texto} (x${tarea.boletos})`;
        listaTareasUI.appendChild(li);

        // Meter la tarea a la ruleta tantas veces como boletos tenga
        for (let i = 0; i < tarea.boletos; i++) {
            rebanadas.push(tarea.texto);
        }
    });

    dibujarRuleta();
}

// 2. Dibujar la ruleta en el Canvas
function dibujarRuleta() {
    const totalRebanadas = rebanadas.length;
    if (totalRebanadas === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }

    const tamañoAngulo = (2 * Math.PI) / totalRebanadas;
    const centro = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < totalRebanadas; i++) {
        const anguloInicio = anguloActual + i * tamañoAngulo;
        const anguloFin = anguloInicio + tamañoAngulo;

        // Dibujar rebanada
        ctx.beginPath();
        ctx.moveTo(centro, centro);
        ctx.arc(centro, centro, centro, anguloInicio, anguloFin);
        ctx.fillStyle = colores[i % colores.length];
        ctx.fill();
        ctx.stroke();

        // Dibujar Texto de la tarea
        ctx.save();
        ctx.translate(centro, centro);
        ctx.rotate(anguloInicio + tamañoAngulo / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#000";
        ctx.font = "bold 14px Arial";
        // Acortar texto si es muy largo para que no se salga
        const textoCorto = rebanadas[i].length > 12 ? rebanadas[i].substring(0, 10) + "..." : rebanadas[i];
        ctx.fillText(textoCorto, centro - 20, 5);
        ctx.restore();
    }
}

// 3. Animación del Giro
btnGirar.addEventListener("click", () => {
    if (estaGirando || rebanadas.length === 0) return;
    estaGirando = true;

    // Fuerza de giro inicial aleatoria y desaceleración
    let velocidad = Math.random() * 0.4 + 0.3; 
    const desaceleracion = 0.985; 

    function animar() {
        velocidad *= desaceleracion;
        anguloActual += velocidad;

        dibujarRuleta();

        if (velocidad > 0.001) {
            requestAnimationFrame(animar);
        } else {
            estaGirando = false;
            calcularGanador();
        }
    }
    animar();
});

// 4. Determinar qué tarea cayó bajo la flecha (en la parte superior: -90 grados o 1.5 * PI)
function calcularGanador() {
    const totalRebanadas = rebanadas.length;
    const tamañoAngulo = (2 * Math.PI) / totalRebanadas;

    // Normalizar el ángulo actual para mantenerlo entre 0 y 2PI
    let anguloNormalizado = anguloActual % (2 * Math.PI);
    
    // La flecha está arriba (en 3 * Math.PI / 2). Buscamos qué índice coincide matemáticamente.
    let indiceGanador = Math.floor(( (3 * Math.PI / 2) - anguloNormalizado + 2 * Math.PI) % (2 * Math.PI) / tamañoAngulo);
    
    alert(`¡LA TAREA QUE TIENES QUE HACES ES:  ${rebanadas[indiceGanador]}!`);
}

// --- SISTEMA DE RACHA DIARIA ---

document.addEventListener("DOMContentLoaded", () => {
    actualizarRachaDiaria();
});

function obtenerFechaLocalTexto(fecha) {
    // Retorna la fecha en formato YYYY-MM-DD usando la zona horaria local
    const offset = fecha.getTimezoneOffset();
    const fechaLocal = new Date(fecha.getTime() - (offset * 60 * 1000));
    return fechaLocal.toISOString().split('T')[0];
}

function actualizarRachaDiaria() {
    const elementoContador = document.getElementById("contador-racha");
    const elementoMensaje = document.getElementById("mensaje-racha");

    // 1. Obtener los datos actuales de la computadora del usuario
    let rachaGuardada = localStorage.getItem("racha_tareas");
    
    const hoyTexto = obtenerFechaLocalTexto(new Date());
    
    // Crear objeto por defecto si el usuario nunca ha entrado antes
    let datosRacha = rachaGuardada ? JSON.parse(rachaGuardada) : { contador: 0, ultimaFecha: "" };

    if (datosRacha.contador === 0) {
        // Caso A: Es la primera vez que entra a la app
        datosRacha.contador = 1;
        datosRacha.ultimaFecha = hoyTexto;
        elementoMensaje.textContent = "¡Has iniciado tu racha de productividad! 🔥";
    } else {
        // Calcular la diferencia de días entre HOY y la ÚLTIMA VEZ que entró
        const fechaHoy = new Date(hoyTexto);
        const fechaUltima = new Date(datosRacha.ultimaFecha);
        
        // Diferencia en milisegundos convertida a días
        const diferenciaTiempo = fechaHoy - fechaUltima;
        const diferenciaDias = Math.floor(diferenciaTiempo / (1000 * 60 * 60 * 24));

        if (diferenciaDias === 1) {
            // Caso B: Volvió exactamente al día siguiente consecutivamente
            datosRacha.contador += 1;
            datosRacha.ultimaFecha = hoyTexto;
            elementoMensaje.textContent = "¡Excelente! Mantienes tu racha un día más. 🔥";
        } else if (diferenciaDias > 1) {
            // Caso C: Pasaron 2 días o más, la racha se rompió
            datosRacha.contador = 1;
            datosRacha.ultimaFecha = hoyTexto;
            elementoMensaje.textContent = "Oh no, pasó demasiado tiempo. ¡Racha reiniciada! ⏱️";
        } else {
            // Caso D: Volvió a entrar el mismo día (diferenciaDias === 0)
            elementoMensaje.textContent = "¡Ya registraste tu día de hoy! Vuelve mañana.";
        }
    }

    // 2. Guardar los datos actualizados de vuelta en el navegador
    localStorage.setItem("racha_tareas", JSON.stringify(datosRacha));

    // 3. Pintar el número final en la pantalla
    elementoContador.textContent = datosRacha.contador;
}