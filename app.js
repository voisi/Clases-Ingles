// --- Estado global ---
let currentClase = null;
let currentRepasoData = null;
let currentConvIdx = 0;

// --- Navegación ---
function volverAlInicio() {
  document.getElementById('view-home').classList.remove('hidden');
  document.getElementById('view-lesson').classList.add('hidden');
  document.getElementById('view-repaso').classList.add('hidden');
}

// --- Cargar lista de lecciones desde JSON local ---
async function cargarLecciones() {
  const container = document.getElementById('lesson-list');
  let i = 1;
  let html = '';
  const completadas = JSON.parse(localStorage.getItem('voisi_completadas') || '[]');

  while (true) {
    try {
      const res = await fetch(`clases/clase${i}.json`);
      if (!res.ok) break;
      const data = await res.json();
      const id = `clase${i}`;
      
      if (completadas.includes(id)) {
        html += `
          <div class="lesson-item">
            <span><strong>Clase ${i}</strong>: ${data.titulo}</span>
            <span style="color: var(--verde); font-weight: bold;">✅ Completado</span>
          </div>`;
      } else {
        html += `
          <div class="lesson-item">
            <span><strong>Clase ${i}</strong>: ${data.titulo}</span>
            <div>
              <button class="btn btn-primary" onclick="abrirClase('${id}')">Abrir</button>
              <button class="btn btn-repaso" style="margin-top:6px;" onclick="abrirRepaso('${id}')">Repasar</button>
            </div>
          </div>`;
      }
      i++;
    } catch (e) {
      break;
    }
  }

  if (!html) html = '<p>No hay lecciones disponibles.</p>';
  container.innerHTML = html;
}

// --- Abrir lección completa ---
async function abrirClase(id) {
  const res = await fetch(`clases/${id}.json`);
  currentClase = await res.json();
  currentClase.id = id;
  mostrarPaso1();
  document.getElementById('view-home').classList.add('hidden');
  document.getElementById('view-lesson').classList.remove('hidden');
}

// --- Paso 1: Audio con archivos locales ---
function mostrarPaso1() {
  const c = document.getElementById('lesson-content');
  c.innerHTML = `<h3 style="color:var(--naranja)">Paso 1: Escucha 🎧</h3>`;
  
  currentClase.dialogo.forEach((l, i) => {
    const div = document.createElement('div');
    div.style = "background:white; padding:10px; border-radius:10px; margin-bottom:8px; display:flex; align-items:center; gap:10px; border:1px solid #eee;";
    div.innerHTML = `
      <button class="btn" style="width:auto; padding:5px 10px; background:var(--verde); color:white;" 
              onclick="playAudio('${currentClase.id}', ${i})">▶</button>
      <span>${l.ingles}</span>`;
    c.appendChild(div);
  });
  c.innerHTML += `<button class="btn btn-primary" onclick="mostrarPaso2()">Siguiente →</button>`;
}

// --- Paso 2: Significados ---
function mostrarPaso2() {
  const c = document.getElementById('lesson-content');
  c.innerHTML = `<h3 style="color:var(--naranja)">Paso 2: Comprensión 💡</h3>`;
  
  currentClase.dialogo.forEach(item => {
    c.innerHTML += `
      <div style="background:white; padding:15px; border-radius:15px; margin-bottom:10px; border:2px solid var(--verde-soft); cursor:pointer;"
           onclick="this.querySelector('.trad').classList.toggle('hidden')">
        <b>${item.ingles}</b>
        <div class="trad hidden" style="margin-top:10px; color:var(--verde);">
          <strong>${item.espanol}</strong>
          <p style="font-size:12px; color:#666;">${item.explicacion}</p>
        </div>
      </div>`;
  });
  c.innerHTML += `<button class="btn btn-primary" onclick="mostrarPaso3()">Siguiente →</button>`;
}

// --- Paso 3: Copia escrita ---
function mostrarPaso3() {
  const c = document.getElementById('lesson-content');
  c.innerHTML = `<h3 style="color:var(--naranja)">Paso 3: Memoria Escrita ✍️</h3>`;
  
  currentClase.dialogo.forEach((item, i) => {
    const txt = limpiarTexto(item.ingles);
    c.innerHTML += `
      <div class="card" style="margin-bottom:12px; text-align:left; padding:15px;">
        <p style="color:var(--naranja); font-weight:bold;">${txt}</p>
        <input type="text" id="cp-${i}" placeholder="Copia aquí...">
        <button class="btn" style="background:#666; color:white; font-size:11px; width:auto; padding:5px 15px;" 
                onclick="validarCopia(${i}, '${txt.replace(/'/g,"\\'")}')">Validar</button>
        <p id="m-cp-${i}" class="hidden" style="margin:5px 0 0 0; font-weight:bold;"></p>
      </div>`;
  });
  c.innerHTML += `<button class="btn btn-primary" onclick="mostrarPaso4()">Siguiente →</button>`;
}

// --- Paso 4: Dictado ---
function mostrarPaso4() {
  const c = document.getElementById('lesson-content');
  c.innerHTML = `<h3 style="color:var(--naranja)">Paso 4: Dictado 👂</h3>`;
  
  currentClase.dialogo.forEach((item, i) => {
    const txt = limpiarTexto(item.ingles);
    c.innerHTML += `
      <div class="card" style="margin-bottom:12px; text-align:left; padding:15px;">
        <button class="btn" style="width:auto; padding:5px 15px; background:var(--verde); color:white; margin-bottom:10px;" 
                onclick="playAudio('${currentClase.id}', ${i})">👂 Escuchar</button>
        <input type="text" id="dt-${i}" placeholder="Escribe lo que escuchas...">
        <button class="btn" style="background:#666; color:white; font-size:11px; width:auto; padding:5px 15px;" 
                onclick="validarDictado(${i}, '${txt.replace(/'/g,"\\'")}')">Verificar</button>
        <p id="m-dt-${i}" class="hidden" style="margin:5px 0 0 0; font-weight:bold;"></p>
      </div>`;
  });
  c.innerHTML += `<button class="btn btn-primary" onclick="mostrarPaso5()">Siguiente →</button>`;
}

// --- Paso 5: Examen final ---
function mostrarPaso5() {
  const c = document.getElementById('lesson-content');
  c.innerHTML = `<h3 style="color:var(--naranja)">Paso 5: Examen Final 🎯</h3>`;
  
  currentClase.ejercicios.forEach((ex, i) => {
    c.innerHTML += `
      <div class="card" style="margin-bottom:15px; text-align:left; padding:20px;">
        <p><b>${ex.pregunta}</b></p>
        <input type="text" id="fn-${i}" placeholder="Respuesta...">
        <p id="fb-${i}" style="font-size:13px; margin-top:5px;"></p>
      </div>`;
  });
  c.innerHTML += `<button class="btn btn-primary" onclick="evaluarExamen()">ENVIAR EXAMEN 🍊</button>`;
}

// --- Funciones auxiliares ---

function limpiarTexto(t) {
  // Mantiene tu lógica: quita el prefijo A: o B: y las comillas
  return t.replace(/^[AB]:\s*/, "").replace(/["“”]/g, "").trim();
}

function normalizar(t) {
  return t
    .toLowerCase()
    .replace(/[.,?¿!¡]/g, "") // Removes punctuation (specifically requested . and ,)
    .replace(/\s+/g, " ")     // Replaces multiple spaces with single space
    .trim();                  // Trims ends
}
// --- Validaciones ---
function validarCopia(i, correcto) {
  const input = document.getElementById(`cp-${i}`);
  const msg = document.getElementById(`m-cp-${i}`);
  if (normalizar(input.value) === normalizar(correcto)) {
    msg.textContent = "✅ Correcto";
    msg.style.color = "var(--verde)";
    msg.classList.remove("hidden");
  } else {
    msg.textContent = "❌ Intenta de nuevo";
    msg.style.color = "red";
    msg.classList.remove("hidden");
  }
}

function validarDictado(i, correcto) {
  const input = document.getElementById(`dt-${i}`);
  const msg = document.getElementById(`m-dt-${i}`);
  if (normalizar(input.value) === normalizar(correcto)) {
    msg.textContent = "✅ ¡Bien!";
    msg.style.color = "var(--verde)";
    msg.classList.remove("hidden");
  } else {
    msg.textContent = "❌ Revisa tu ortografía";
    msg.style.color = "red";
    msg.classList.remove("hidden");
  }
}

function evaluarExamen() {
  let errores = 0;
  currentClase.ejercicios.forEach((ex, i) => {
    const input = document.getElementById(`fn-${i}`);
    const fb = document.getElementById(`fb-${i}`);
    const user = normalizar(input.value);
    const correct = normalizar(ex.respuesta);
    
    if (user === correct) {
      fb.innerHTML = "✅ ¡Correcto!";
      fb.style.color = "var(--verde)";
    } else {
      errores++;
      fb.innerHTML = `❌ Se dice: <em>${ex.respuesta}</em>`;
      fb.style.color = "red";
    }
  });

  if (errores === 0) {
    // ✅ MARCAR COMO COMPLETADA
    const completadas = JSON.parse(localStorage.getItem('voisi_completadas') || '[]');
    if (!completadas.includes(currentClase.id)) {
      completadas.push(currentClase.id);
      localStorage.setItem('voisi_completadas', JSON.stringify(completadas));
    }

    // Mensaje final
    const c = document.getElementById('lesson-content');
    c.innerHTML = `
      <div class="card">
        <h2 style="color:var(--verde); margin-bottom:10px;">🎉 ¡Felicidades!</h2>
        <p>Has completado la lección:</p>
        <p><strong>${currentClase.titulo}</strong></p>
        <p>Ahora aparecerá como <strong>✅ Completado</strong>.</p>
        <button class="btn btn-primary" onclick="volverAlInicio()">Volver al Inicio</button>
      </div>
    `;
  }
}

// --- Reproducción de audio desde archivos locales ---
function playAudio(claseId, index) {
  const audioPath = `audio/${claseId}/${index}.mp3`;
  const audio = new Audio(audioPath);
  audio.play().catch(e => {
    console.warn("Audio no encontrado:", audioPath);
    alert("Audio no disponible para esta línea.");
  });
}

// --- REPASO ---
async function abrirRepaso(id) {
  const res = await fetch(`clases/${id}.json`);
  currentRepasoData = await res.json();
  currentRepasoData.id = id;
  currentConvIdx = 0;
  renderVocabularioRepaso();
  document.getElementById('view-home').classList.add('hidden');
  document.getElementById('view-repaso').classList.remove('hidden');
}

function renderVocabularioRepaso() {
  const c = document.getElementById('repaso-content');
  const repaso = currentRepasoData.repaso;
  let html = `
    <h2 style="color:var(--verde); margin-bottom:5px;">Repaso: ${currentRepasoData.titulo}</h2>
    <p style="margin-bottom:25px; color:#718096; font-size: 0.95rem;">Toca las tarjetas para ver traducción.</p>
    <div style="display: grid; gap: 12px;">`;

  repaso.vocabularioAnki.forEach((item, idx) => {
    html += `
      <div class="card" style="margin-bottom:0; padding:18px 22px; display:flex; justify-content:space-between; align-items:center; border:2px solid #EDF2F7;">
        <div style="text-align:left; flex:1;">
          <b style="font-size:1.15rem;">${item.palabra}</b>
          <div class="t hidden" style="color:var(--verde); margin-top:4px; font-weight:700; font-size:0.95rem;">
            ${item.traduccion}
          </div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn" style="width:auto; padding:5px 10px; background:var(--verde); color:white; font-size:12px;"
                  onclick="playAudioVocab('${currentRepasoData.id}', ${idx})">▶</button>
          <button style="background:none; border:none; cursor:pointer; font-size:18px; color:var(--naranja);"
                  onclick="this.parentElement.previousElementSibling.querySelector('.t').classList.toggle('hidden')">
            ℹ️
          </button>
        </div>
      </div>`;
  });

  html += `</div>
    <button class="btn btn-primary" style="margin-top:30px;" onclick="mostrarSiguienteConversacionRepaso()">
      Empezar Práctica →
    </button>`;
  c.innerHTML = html;
}

function playAudioVocab(claseId, index) {
  const audioPath = `audio/${claseId}/vocab/${index}.mp3`;
  const audio = new Audio(audioPath);
  audio.play().catch(e => {
    console.warn("Audio de vocabulario no encontrado:", audioPath);
    alert("Audio no disponible para esta palabra.");
  });
}

function mostrarSiguienteConversacionRepaso() {
  const c = document.getElementById('repaso-content');
  const convs = currentRepasoData.repaso.nuevasConversaciones;
  if (currentConvIdx >= convs.length) {
    c.innerHTML = `<div class="card"><h2>✨ ¡Repaso Completado!</h2><button class="btn btn-primary" onclick="volverAlInicio()">Volver al Inicio</button></div>`;
    return;
  }

  const conv = convs[currentConvIdx];
  let inputCount = 0;
  const linesHtml = conv.lineas.map(l => {
    if (l.includes("____")) {
      const matchPista = l.match(/\(([^)]+)\)/);
      const pista = matchPista ? matchPista[1] : "";
      const textoAntes = l.split(/_{2,}/)[0].replace(/\([^)]+\)/g, "").replace(/"/g, "").trim();
      const textoDespues = (l.split(/_{2,}/)[1] || "").replace(/\([^)]+\)/g, "").replace(/"/g, "").trim();
      const ans = conv.respuestas[inputCount++];
      return `
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:5px; margin-bottom:12px;">
          <span>${textoAntes}</span>
          <input type="text" class="rev-input-inline" data-ans="${ans}" placeholder="..." style="min-width:120px;">
          <span>${textoDespues}</span>
          ${pista ? `<small style="color:#999; font-style:italic;">(${pista})</small>` : ''}
        </div>`;
    }
    return `<p style="text-align:left; margin-bottom:12px; opacity:0.8;">${l}</p>`;
  }).join('');

  c.innerHTML = `
    <h3 style="color:var(--verde)">Práctica ${currentConvIdx + 1} de ${convs.length}</h3>
    <div class="card" style="padding:25px; border-radius:20px;">
      <h4 style="color:var(--naranja); margin-top:0;">${conv.titulo}</h4>
      <div>${linesHtml}</div>
      <p id="rev-feedback" style="font-weight:bold; margin-top:15px;"></p>
      <div style="display:flex; gap:10px; justify-content:center;">
        <button class="btn btn-repaso" onclick="validarHuecosRepaso()">Comprobar</button>
        <button id="btn-next-repaso" class="btn btn-primary hidden" onclick="avanzarConversacionRepaso()">Siguiente →</button>
      </div>
    </div>`;
}

function validarHuecosRepaso() {
  const inputs = document.querySelectorAll('.rev-input-inline');
  const feedback = document.getElementById('rev-feedback');
  const btnNext = document.getElementById('btn-next-repaso');
  let todasBien = true;
  inputs.forEach(input => {
    const user = normalizar(input.value);
    const correct = normalizar(input.dataset.ans);
    if (user === correct && user !== "") {
      input.style.color = "var(--verde)";
      input.style.borderBottomColor = "var(--verde)";
    } else {
      input.style.color = "red";
      input.style.borderBottomColor = "red";
      todasBien = false;
    }
  });
  if (todasBien) {
    feedback.innerHTML = "✅ ¡Excelente!";
    feedback.style.color = "var(--verde)";
    btnNext.classList.remove('hidden');
  } else {
    feedback.innerHTML = "❌ Revisa las respuestas en rojo.";
    feedback.style.color = "red";
    btnNext.classList.add('hidden');
  }
}

function avanzarConversacionRepaso() {
  currentConvIdx++;
  mostrarSiguienteConversacionRepaso();
}

// --- Iniciar app ---
document.addEventListener('DOMContentLoaded', () => {
  cargarLecciones();
});