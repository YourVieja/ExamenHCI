/* ==========================================================================
   LÓGICA INTERACTIVA DE CONECTA PARQUES (Vanilla JS sin dependencias)
   Principios aplicados:
   - Visibilidad del estado del sistema (notificaciones y progreso claro)
   - Control y libertad del usuario (aceptar/corregir/rechazar IA, volver atrás)
   - Prevención de errores (validación de edad en reservas grupales)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  renderStepper();
});

/* --------------------------------------------------------------------------
   1. NAVEGACIÓN ENTRE LOS 3 SEGMENTOS (Consistencia y Arquitectura)
   -------------------------------------------------------------------------- */
function initTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".segment-view");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      // Desactivar todas las pestañas
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });

      // Ocultar todas las vistas
      panels.forEach((panel) => {
        panel.classList.remove("active");
        panel.hidden = true;
      });

      // Activar pestaña y vista seleccionada
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      const targetPanel = document.getElementById(tab.dataset.target);
      targetPanel.classList.add("active");
      targetPanel.hidden = false;
    });
  });
}

/* --------------------------------------------------------------------------
   2. SISTEMA DE NOTIFICACIONES VISUALES (Visibilidad del estado del sistema)
   -------------------------------------------------------------------------- */
function showToast(message) {
  const toast = document.getElementById("global-toast");
  const msgEl = document.getElementById("toast-message");
  msgEl.textContent = message;
  toast.classList.remove("hidden");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 5000);
}

function closeToast() {
  document.getElementById("global-toast").classList.add("hidden");
}

/* --------------------------------------------------------------------------
   3. SEGMENTO 1 (ADULTO 30-50): SISTEMA DE PASOS Y RESERVAS
   -------------------------------------------------------------------------- */
let currentStep = 1;
const totalSteps = 3;

const stepsData = [
  {
    title: "Paso 1: Elige el parque y el espacio comunitario",
    desc: "Selecciona si necesitas una pérgola familiar, salón techado o zona verde. Todos los espacios muestran su capacidad y accesibilidad.",
    actionHtml: `
      <label for="step-park"><strong>Parque seleccionado:</strong></label>
      <select id="step-park" style="margin-left:8px; padding:6px; border-radius:6px;">
        <option value="Parque El Olivar — Zona Pérgolas">Parque El Olivar — Zona Pérgolas</option>
        <option value="Parque de la Amistad — Salón Comunitario">Parque de la Amistad — Salón Comunitario</option>
      </select>
    `
  },
  {
    title: "Paso 2: Verifica fecha y turno disponible",
    desc: "Los turnos familiares duran 2 horas. No tiene costo para vecinos registrados.",
    actionHtml: `
      <label for="step-date"><strong>Fecha deseada:</strong></label>
      <input type="date" id="step-date" value="2026-12-12" style="margin-left:8px; padding:6px; border-radius:6px;">
    `
  },
  {
    title: "Paso 3: Confirma y recibe tu pase digital",
    desc: "Al confirmar, tu reserva aparecerá resaltada en el panel superior y recibirás una notificación visual inmediata.",
    actionHtml: `
      <button type="button" class="btn-primary" onclick="completarReservaDesdePasos()">✅ Confirmar Gestión Ahora</button>
    `
  }
];

function renderStepper() {
  const stepObj = stepsData[currentStep - 1];
  document.getElementById("step-counter").textContent = `Paso ${currentStep} de ${totalSteps}`;
  document.getElementById("progress-fill").style.width = `${(currentStep / totalSteps) * 100}%`;

  const progressBar = document.querySelector(".stepper-progress");
  progressBar.setAttribute("aria-valuenow", currentStep);

  document.getElementById("step-content").innerHTML = `
    <h4 style="margin-bottom:6px; color:#2E7D32;">${stepObj.title}</h4>
    <p style="margin-bottom:12px;">${stepObj.desc}</p>
    <div>${stepObj.actionHtml}</div>
  `;

  document.getElementById("btn-prev-step").disabled = currentStep === 1;
  document.getElementById("btn-next-step").disabled = currentStep === totalSteps;
}

function changeStep(delta) {
  const next = currentStep + delta;
  if (next >= 1 && next <= totalSteps) {
    currentStep = next;
    renderStepper();
  }
}

function toggleStepper() {
  const panel = document.getElementById("stepper-container");
  panel.scrollIntoView({ behavior: "smooth" });
  currentStep = 1;
  renderStepper();
}

let reservasAdultoCount = 1;

function confirmarReservaAdulto(nombreLugar) {
  reservasAdultoCount++;
  document.getElementById("adulto-reserva-badge").textContent = `🔔 ${reservasAdultoCount} Reservas Activas`;
  document.getElementById("adulto-reserva-texto").textContent = `Última reserva: ${nombreLugar} (Confirmada)`;
  showToast(`✅ Reserva confirmada en ${nombreLugar}. Visible en tu panel superior.`);
}

function completarReservaDesdePasos() {
  confirmarReservaAdulto("Reserva Guiada - Parque El Olivar");
}

/* IA Segmento 1: Chatbot de operaciones */
function handleAIChat(action) {
  const chatWindow = document.getElementById("ai-chat-window");
  const controls = document.getElementById("ai-chat-controls");

  if (action === "aceptar") {
    chatWindow.innerHTML += `<div class="chat-msg user"><strong>Tú:</strong> Acepto la sugerencia.</div>`;
    chatWindow.innerHTML += `<div class="chat-msg bot"><strong>Asistente IA:</strong> ¡Listo! Solicitud pre-cargada para el sábado 10:00 AM.</div>`;
    confirmarReservaAdulto("Parque El Olivar (Asistido por IA)");
    controls.classList.add("hidden");
  } else if (action === "corregir") {
    chatWindow.innerHTML += `<div class="chat-msg bot"><strong>Asistente IA:</strong> Entendido. Escribe abajo qué día o parque prefieres para corregir la operación.</div>`;
    document.getElementById("chat-input").focus();
  } else if (action === "rechazar") {
    chatWindow.innerHTML += `<div class="chat-msg user"><strong>Tú:</strong> Rechazar sugerencia de IA.</div>`;
    chatWindow.innerHTML += `<div class="chat-msg bot"><strong>Asistente IA:</strong> Sugerencia descartada. Puedes realizar la reserva manualmente en las tarjetas de arriba.</div>`;
    controls.classList.add("hidden");
  }
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendUserChat(event) {
  event.preventDefault();
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  const chatWindow = document.getElementById("ai-chat-window");
  chatWindow.innerHTML += `<div class="chat-msg user"><strong>Tú:</strong> ${text}</div>`;
  chatWindow.innerHTML += `<div class="chat-msg bot"><strong>Asistente IA:</strong> Para "${text}", solo necesitas elegir el espacio en el Paso 1 y confirmar. No se requiere pago previo.</div>`;
  input.value = "";
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

/* --------------------------------------------------------------------------
   4. SEGMENTO 2 (JOVEN 20-30): BÚSQUEDA PROTAGONISTA, AUDIO IA Y FEED
   -------------------------------------------------------------------------- */
function filterPosts(query) {
  const q = query.toLowerCase();
  const posts = document.querySelectorAll("#posts-feed .post-card");
  posts.forEach((post) => {
    const content = post.innerText.toLowerCase();
    post.style.display = content.includes(q) ? "flex" : "none";
  });
}

function filterCategory(category, btnEl) {
  document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
  btnEl.classList.add("active");

  const posts = document.querySelectorAll("#posts-feed .post-card");
  posts.forEach((post) => {
    if (category === "todos" || post.dataset.category === category) {
      post.style.display = "flex";
    } else {
      post.style.display = "none";
    }
  });
}

function unirseActividad(titulo) {
  showToast(`🏃 ¡Te uniste a "${titulo}"! Te enviamos el punto de encuentro.`);
}

/* IA Segmento 2: Búsqueda por Audio */
function triggerVoiceAI() {
  const panel = document.getElementById("voice-ai-panel");
  panel.classList.remove("hidden");
  showToast("🎙️ Escuchando audio y procesando intención con IA...");
}

function confirmVoiceAI() {
  const searchInput = document.getElementById("search-joven");
  searchInput.value = "running";
  filterPosts("running");
  document.getElementById("voice-ai-panel").classList.add("hidden");
  showToast("✨ Búsqueda por voz aplicada: actividades de running.");
}

function editVoiceAI() {
  const panel = document.getElementById("voice-ai-panel");
  panel.classList.add("hidden");
  const searchInput = document.getElementById("search-joven");
  searchInput.value = "";
  searchInput.focus();
}

function rejectVoiceAI() {
  document.getElementById("voice-ai-panel").classList.add("hidden");
  showToast("Búsqueda por voz cancelada.");
}

/* --------------------------------------------------------------------------
   5. SEGMENTO 3 (ADOLESCENTE 15-20): MAPA GPS, RESERVA GRUPAL Y SMARTWATCH IA
   -------------------------------------------------------------------------- */
function toggleMapSize() {
  const wrapper = document.getElementById("gps-map-wrapper");
  const btn = document.getElementById("btn-toggle-map");
  wrapper.classList.toggle("expanded");

  if (wrapper.classList.contains("expanded")) {
    btn.textContent = "🗕 Reducir Mapa GPS";
  } else {
    btn.textContent = "🔍 Agrandar Mapa GPS";
  }
}

function selectMapPlace(title, status, routeInfo) {
  document.getElementById("map-place-title").textContent = title;
  document.getElementById("map-place-desc").textContent = `${status} • ${routeInfo}`;

  // Sincronizar también con la vista previa del Smartwatch IA
  document.getElementById("watch-text").textContent = `Ruta hacia ${title}`;
  showToast(`📍 Seleccionado en mapa: ${title}`);
}

let participantCount = 1;

function addParticipant() {
  participantCount++;
  const container = document.getElementById("participants-container");
  const div = document.createElement("div");
  div.className = "participant-card";
  div.innerHTML = `
    <h4>Persona ${participantCount}</h4>
    <div class="participant-fields">
      <input type="text" placeholder="Nombre y apellido" required>
      <input type="number" class="age-input" placeholder="Edad" min="12" max="99" value="15" onchange="validateGroupAccess()" required>
    </div>
  `;
  container.appendChild(div);
  validateGroupAccess();
}

/* Regla de negocio: si alguien tiene problema de ingreso (ej. menor de 16 en Muro Escalada), sale anuncio */
function validateGroupAccess() {
  const place = document.getElementById("group-place-select").value;
  const ages = Array.from(document.querySelectorAll(".age-input")).map((el) => parseInt(el.value, 10) || 0);
  const alertBox = document.getElementById("group-access-alert");

  const hasUnderageRestriction = place === "Muro Escalada" && ages.some((age) => age < 16);

  if (hasUnderageRestriction) {
    alertBox.classList.remove("hidden");
  } else {
    alertBox.classList.add("hidden");
  }
}

function submitGroupBooking(event) {
  event.preventDefault();
  const place = document.getElementById("group-place-select").value;
  showToast(`✅ Reserva grupal (${participantCount} personas) registrada para ${place}.`);
}

/* IA Segmento 3: Mapa en Smartwatch */
function handleWatchAI(action) {
  const watchText = document.getElementById("watch-text");
  const watchDist = document.getElementById("watch-distance");

  if (action === "aceptar") {
    showToast("⌚ Ruta sincronizada con tu reloj inteligente.");
    watchText.textContent = "Navegación activa en reloj";
  } else if (action === "corregir") {
    watchDist.textContent = "600 m";
    watchText.textContent = "Destino corregido: Cancha Norte";
    showToast("⌚ Destino actualizado en la vista de reloj.");
  } else if (action === "rechazar") {
    watchDist.textContent = "--";
    watchText.textContent = "Sincronización IA pausada";
    showToast("Vista previa de reloj desactivada.");
  }
}

/* --------------------------------------------------------------------------
   6. UTILIDADES COMPARTIDAS (Filtro tarjetas y Modal de Rutas)
   -------------------------------------------------------------------------- */
function filterCards(containerId, query) {
  const q = query.toLowerCase();
  const cards = document.querySelectorAll(`#${containerId} .place-card`);
  cards.forEach((card) => {
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(q) ? "flex" : "none";
  });
}

function mostrarRutaModal(titulo, indicaciones) {
  document.getElementById("modal-route-title").textContent = `Cómo llegar: ${titulo}`;
  document.getElementById("modal-route-body").textContent = indicaciones;
  document.getElementById("route-modal").classList.remove("hidden");
}

function closeRouteModal() {
  document.getElementById("route-modal").classList.add("hidden");
}