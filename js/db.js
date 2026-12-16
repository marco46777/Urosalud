// Base de datos local: se guarda en el navegador (localStorage)
const MEDICOS = [
  {
    id: 1,
    nombre: "Dr. Jhonaiker Hernández",
    servicio: "Tratamiento de enfermedades de transmisión sexual",
    desde: 10,
    hasta: 16,
  },
  {
    id: 2,
    nombre: "Dr. Marco Rhenals",
    servicio: "Consulta médica especializada",
    desde: 10.5,
    hasta: 14,
  },
  {
    id: 3,
    nombre: "Dr. Edison Enrique",
    servicio: "Procedimientos diagnósticos urológicos",
    desde: 11.5,
    hasta: 16.5,
  },
  {
    id: 4,
    nombre: "Dra. Isabella Mountbatten-Windsor",
    servicio: "Disfunciones sexuales femeninas",
    desde: 11.5,
    hasta: 17,
  },
];
const DB = {
  leer() {
    try {
      return JSON.parse(localStorage.getItem("urosalud"));
    } catch {
      return null;
    }
  },
  guardar() {
    localStorage.setItem("urosalud", JSON.stringify(datos));
  },
};
async function cifrar(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
let datos = DB.leer() || { usuarios: [], citas: [], pqrsd: [], sesion: null };
async function sembrar() {
  if (datos.usuarios.length) return;
  const clave = await cifrar("demo1234");
  datos.usuarios.push(
    {
      id: 1,
      nombre: "Valeria Sagrada",
      correo: "secretaria@urosalud.co",
      clave,
      rol: "secretaria",
    },
    ...MEDICOS.map((m) => ({
      id: 10 + m.id,
      nombre: m.nombre,
      correo: `medico${m.id}@urosalud.co`,
      clave,
      rol: "medico",
      medico: m.id,
    })),
  );
  DB.guardar();
}
