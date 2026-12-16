const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const yo = () => datos.usuarios.find((u) => u.id === datos.sesion);
const medico = (id) => MEDICOS.find((m) => m.id === +id);
const iso = (d) => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const aviso = (t) => {
  $("#aviso").textContent = t;
  setTimeout(() => ($("#aviso").textContent = ""), 4000);
};
const campo = (n, etiqueta, tipo = "text", extra = "") =>
  `<label>${etiqueta}<input name="${n}" type="${tipo}" required ${extra}></label>`;
const lista = (nombre, etiqueta, ops) =>
  `<label>${etiqueta}<select name="${nombre}" required><option value="">Selecciona</option>${ops
    .map((o) => {
      const [v, t] = [].concat(o);
      return `<option value="${v}">${t ?? v}</option>`;
    })
    .join("")}</select></label>`;

const vistas = {
  inicio:
    () => `<section class="portada"><h1>Tu cita de urología, sin filas</h1><p>En Urosalud cuidamos tu salud urológica con un equipo médico experto.</p><a class="boton" href="#${yo() ? "citas" : "registro"}">Agendar cita</a></section>
  <h2>Especialistas y servicios</h2><ul class="lista tarjetas">${MEDICOS.map((m) => `<li><strong>${m.nombre}</strong><span>${m.servicio}, de ${hora(m.desde)} a ${hora(m.hasta)}</span></li>`).join("")}</ul>`,
  ingresar: () =>
    `<h1>Ingresar</h1><form id="ingresar">${campo("correo", "Correo", "email")}${campo("clave", "Contraseña", "password")}<button class="ancho">Ingresar</button></form><p>¿No tienes cuenta? <a href="#registro">Regístrate</a></p>`,
  registro: () =>
    `<h1>Crear cuenta</h1><form id="registro">${campo("nombre", "Nombre")}${campo("apellido", "Apellido")}${campo("cedula", "Cédula", "text", 'pattern="[0-9]{6,12}"')}${campo("nacimiento", "Fecha de nacimiento", "date")}${campo("correo", "Correo", "email")}${campo("telefono", "Teléfono", "tel")}${campo("direccion", "Dirección")}${lista("ciudad", "Ciudad", ["Cartagena", "Turbaco"])}${lista("genero", "Género", ["Femenino", "Masculino"])}${campo("clave", "Contraseña", "password", 'minlength="8"')}<button class="ancho">Crear cuenta</button></form>`,
  citas: () => {
    const u = yo();
    if (!u) return vistas.ingresar();
    const mias = datos.citas
      .filter(
        (c) =>
          u.rol === "secretaria" ||
          (u.rol === "medico" ? c.medico === u.medico : c.paciente === u.id),
      )
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    const manana = iso(new Date(Date.now() + 864e5));
    return (
      `<h1>Hola, ${esc(u.nombre)}</h1>` +
      (u.rol !== "paciente"
        ? ""
        : `<h2>Agendar cita</h2><form id="cita">${lista("tipo", "Tipo de cita", ["Particular", "Remitido por EPS", "Otros convenios"])}${lista("convenio", "Convenio", ["Ninguno", "UniSalud", "Servidar", "Ecopetrol"])}${lista(
            "medico",
            "Servicio y especialista",
            MEDICOS.map((m) => [m.id, `${m.servicio} (${m.nombre})`]),
          )}${campo("fecha", "Fecha", "date", `min="${manana}"`)}<label>Hora<select name="hora" required><option value="">Elige especialista y fecha</option></select></label><button class="ancho">Agendar cita</button></form>`) +
      `<h2>Citas</h2><ul class="lista">${
        mias
          .map((c) => {
            const p = datos.usuarios.find((x) => x.id === c.paciente);
            return `<li><span><strong>${c.fecha} a las ${c.hora}</strong><br>${medico(c.medico).nombre}. ${u.rol === "paciente" ? c.tipo : "Paciente: " + esc(p.nombre)}. ${c.estado}</span>${c.estado !== "Agendada" ? "" : `<span>${u.rol === "medico" ? `<button data-id="${c.id}" data-estado="Atendida">Marcar atendida</button> ` : ""}<button class="peligro" data-id="${c.id}" data-estado="Cancelada">Cancelar cita</button></span>`}</li>`;
          })
          .join("") || "<li>Todavía no hay citas.</li>"
      }</ul>`
    );
  },
  pqrsd: () =>
    `<h1>Peticiones, quejas y sugerencias</h1><form id="pqrsd">${lista("tipo", "Tipo", ["Consulta", "Reclamo", "Sugerencia", "Reporte de problema", "Denuncia", "Otro"])}<label>Nombre (vacío si es anónimo)<input name="nombre"></label><label>Correo (opcional)<input name="correo" type="email"></label>${campo("asunto", "Asunto")}<label class="ancho">Descripción<textarea name="descripcion" rows="4" required></textarea></label><button class="ancho">Enviar solicitud</button></form>` +
    (yo()?.rol === "secretaria"
      ? `<h2>Recibidas</h2><ul class="lista">${datos.pqrsd.map((p) => `<li><strong>${p.tipo}: ${esc(p.asunto)}</strong><span>${esc(p.nombre || "Anónimo")} ${esc(p.correo)}</span><span class="ancho">${esc(p.descripcion)}</span></li>`).join("")}</ul>`
      : ""),
};
function hora(h) {
  return `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;
}

function pintar() {
  const v = location.hash.slice(1);
  $("#app").innerHTML = (vistas[v] || vistas.inicio)();
  $("#nav").innerHTML =
    `<a href="#inicio">Inicio</a><a href="#pqrsd">PQRSD</a>` +
    (yo()
      ? `<a href="#citas">Mis citas</a><a href="#" id="salir">Salir</a>`
      : `<a href="#ingresar">Ingresar</a><a href="#registro">Registrarse</a>`);
}
const ir = (v) => {
  location.hash === "#" + v ? pintar() : (location.hash = v);
};

document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target,
    d = Object.fromEntries(new FormData(f));
  if (d.correo) d.correo = d.correo.trim().toLowerCase();
  if (f.id === "registro") {
    const limite = new Date();
    limite.setFullYear(limite.getFullYear() - 18);
    if (d.nacimiento > iso(limite)) return aviso("Debes ser mayor de edad para registrarte.");
    if (datos.usuarios.some((u) => u.correo === d.correo || u.cedula === d.cedula))
      return aviso("Ese correo o cédula ya está registrado.");
    const u = { ...d, id: Date.now(), rol: "paciente", clave: await cifrar(d.clave) };
    datos.usuarios.push(u);
    datos.sesion = u.id;
    DB.guardar();
    ir("citas");
  } else if (f.id === "ingresar") {
    const clave = await cifrar(d.clave);
    const u = datos.usuarios.find((u) => u.correo === d.correo && u.clave === clave);
    if (!u) return aviso("Correo o contraseña incorrectos.");
    datos.sesion = u.id;
    DB.guardar();
    ir("citas");
  } else if (f.id === "cita") {
    datos.citas.push({
      ...d,
      id: Date.now(),
      medico: +d.medico,
      paciente: datos.sesion,
      estado: "Agendada",
    });
    DB.guardar();
    pintar();
    aviso("Cita agendada.");
  } else if (f.id === "pqrsd") {
    datos.pqrsd.push(d);
    DB.guardar();
    f.reset();
    aviso("Solicitud enviada.");
  }
});
document.addEventListener("change", (e) => {
  const f = e.target.form;
  if (f?.id !== "cita" || !["medico", "fecha"].includes(e.target.name)) return;
  const m = medico(f.medico.value),
    libres = [];
  if (m && f.fecha.value)
    for (let h = m.desde; h < m.hasta; h += 0.5)
      if (
        !datos.citas.some(
          (c) =>
            c.medico === m.id &&
            c.fecha === f.fecha.value &&
            c.hora === hora(h) &&
            c.estado !== "Cancelada",
        )
      )
        libres.push(hora(h));
  f.hora.innerHTML =
    '<option value="">Selecciona</option>' + libres.map((h) => `<option>${h}</option>`).join("");
});
document.addEventListener("click", (e) => {
  if (e.target.id === "salir") {
    e.preventDefault();
    datos.sesion = null;
    DB.guardar();
    ir("inicio");
  }
  const c = datos.citas.find((c) => c.id === +e.target.dataset.id);
  if (c) {
    c.estado = e.target.dataset.estado;
    DB.guardar();
    pintar();
  }
});
addEventListener("hashchange", pintar);
sembrar().then(pintar);
