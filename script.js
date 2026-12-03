// ---------- Elementos del HTML ----------
const selectLenguaje = document.getElementById("lenguaje");
const resultado = document.getElementById("resultado");
const botonRefrescar = document.getElementById("refrescar");

// ---------- Lista de lenguajes (nombre y color del punto) ----------
const lenguajes = [
  { nombre: "C++", color: "#f34b7d" },
  { nombre: "Python", color: "#3572a5" },
  { nombre: "PHP", color: "#4f5d95" },
  { nombre: "HTML", color: "#e34c26" },
  { nombre: "Java", color: "#b07219" },
  { nombre: "JavaScript", color: "#f1e05a" },
  { nombre: "CSS", color: "#563d7c" },
];

// Se usa para ignorar respuestas viejas si el usuario cambia de lenguaje rápido
let numeroDeBusqueda = 0;

// ---------- Llenar el menú desplegable ----------
lenguajes.forEach(function (lenguaje) {
  const opcion = document.createElement("option");
  opcion.value = lenguaje.nombre;
  opcion.textContent = lenguaje.nombre;
  selectLenguaje.appendChild(opcion);
});

// ---------- Estados de la interfaz ----------
function mostrarVacio() {
  botonRefrescar.hidden = true;
  resultado.innerHTML = "";
  const caja = document.createElement("div");
  caja.className = "mensaje mensaje-vacio";
  caja.textContent = "Por favor selecciona un lenguaje";
  resultado.appendChild(caja);
}

function mostrarCargando() {
  botonRefrescar.hidden = true;
  resultado.innerHTML = "";
  const caja = document.createElement("div");
  caja.className = "mensaje mensaje-cargando";
  caja.textContent = "Cargando, por favor espera...";
  resultado.appendChild(caja);
}

function mostrarError(texto) {
  botonRefrescar.hidden = true;
  resultado.innerHTML = "";

  const caja = document.createElement("div");
  caja.className = "mensaje mensaje-error";
  caja.textContent = texto;

  const botonReintentar = document.createElement("button");
  botonReintentar.type = "button";
  botonReintentar.className = "boton";
  botonReintentar.textContent = "Haz clic para reintentar";
  botonReintentar.addEventListener("click", buscarRepositorio);

  resultado.appendChild(caja);
  resultado.appendChild(botonReintentar);
}

// Crea un dato pequeño (estrellas, forks, issues)
function crearDato(simbolo, valor, titulo) {
  const dato = document.createElement("span");
  dato.className = "dato";
  dato.title = titulo;
  dato.textContent = simbolo + " " + valor.toLocaleString("es-CO");
  return dato;
}

function mostrarRepositorio(repo, lenguaje) {
  resultado.innerHTML = "";

  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  // Nombre (enlace al repositorio)
  const titulo = document.createElement("h2");
  titulo.className = "tarjeta-nombre";
  const enlace = document.createElement("a");
  enlace.href = repo.html_url;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.textContent = repo.name + " ↗";
  titulo.appendChild(enlace);

  // Descripción
  const descripcion = document.createElement("p");
  descripcion.className = "tarjeta-descripcion";
  descripcion.textContent = repo.description || "Este repositorio no tiene descripción.";

  // Datos: lenguaje, estrellas, forks e issues abiertas
  const datos = document.createElement("div");
  datos.className = "tarjeta-datos";

  const datoLenguaje = document.createElement("span");
  datoLenguaje.className = "dato";
  const punto = document.createElement("span");
  punto.className = "punto";
  punto.style.background = lenguaje.color;
  datoLenguaje.appendChild(punto);
  datoLenguaje.appendChild(document.createTextNode(lenguaje.nombre));

  datos.appendChild(datoLenguaje);
  datos.appendChild(crearDato("★", repo.stargazers_count, "Estrellas"));
  datos.appendChild(crearDato("⑂", repo.forks_count, "Forks"));
  datos.appendChild(crearDato("ⓘ", repo.open_issues_count, "Issues abiertas"));

  tarjeta.appendChild(titulo);
  tarjeta.appendChild(descripcion);
  tarjeta.appendChild(datos);
  resultado.appendChild(tarjeta);

  // Después de una búsqueda exitosa aparece el botón Refrescar
  botonRefrescar.hidden = false;
}

// ---------- Llamada a la API de GitHub ----------
// Pide UN repositorio de la página indicada (per_page=1)
async function pedirPagina(nombreLenguaje, pagina) {
  const consulta = encodeURIComponent("language:" + nombreLenguaje);
  const url =
    "https://api.github.com/search/repositories?q=" +
    consulta +
    "&sort=stars&order=desc&per_page=1&page=" +
    pagina;

  const respuesta = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (!respuesta.ok) {
    throw new Error("Error " + respuesta.status);
  }
  return respuesta.json();
}

// La API solo entrega los primeros 1000 resultados
function paginaAleatoria(maximo) {
  return Math.floor(Math.random() * Math.min(maximo, 1000)) + 1;
}

async function buscarRepositorio() {
  const nombre = selectLenguaje.value;

  // Estado vacío: no hay lenguaje elegido
  if (nombre === "") {
    numeroDeBusqueda++;
    mostrarVacio();
    return;
  }

  const lenguaje = lenguajes.find(function (item) {
    return item.nombre === nombre;
  });

  numeroDeBusqueda++;
  const miBusqueda = numeroDeBusqueda;
  mostrarCargando();

  try {
    let datos = await pedirPagina(nombre, paginaAleatoria(1000));

    // Si esa página no existe (lenguajes con pocos repos), se pide otra válida
    if (datos.items.length === 0 && datos.total_count > 0) {
      datos = await pedirPagina(nombre, paginaAleatoria(datos.total_count));
    }

    // Si el usuario ya cambió de lenguaje, se ignora esta respuesta
    if (miBusqueda !== numeroDeBusqueda) {
      return;
    }

    if (datos.items.length === 0) {
      mostrarError("No se encontraron repositorios");
      return;
    }

    mostrarRepositorio(datos.items[0], lenguaje);
  } catch (error) {
    if (miBusqueda !== numeroDeBusqueda) {
      return;
    }
    mostrarError("Error al obtener los repositorios");
  }
}

// ---------- Eventos ----------
selectLenguaje.addEventListener("change", buscarRepositorio);
botonRefrescar.addEventListener("click", buscarRepositorio);

// Estado inicial
mostrarVacio();
