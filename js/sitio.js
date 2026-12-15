// Orion Aluminio — funcionamiento del sitio
// Los datos (obras, fotos y contacto) vienen de obras.js.

const $ = (sel) => document.querySelector(sel);
const dosDigitos = (n) => String(n).padStart(2, "0");

const gallery = $("#gallery");
const photo = $("#photo");
const thumbs = $("#thumbs");

let obraActual = 0;
let fotoActual = 0;
let vinoDeLaPagina = false; // true si el visor se abrió tocando una obra (y no desde un link directo)

/* ---------- Grilla de obras ---------- */

OBRAS.forEach((obra) => {
  const card = document.createElement("a");
  card.className = "card";
  card.href = `#obra/${obra.id}`;
  card.innerHTML = `
    <div class="frame">
      <img src="${obra.portada}" alt="Obra ${obra.titulo}" loading="lazy">
      <span class="overlay">Ver proyecto</span>
    </div>
    <div class="card-info">
      <h3>${obra.titulo}</h3>
      <span>${dosDigitos(obra.fotos)} fotos</span>
    </div>`;
  card.addEventListener("click", () => (vinoDeLaPagina = true));
  $("#grid").append(card);
});

/* ---------- Visor de fotos ---------- */

function abrirObra(indice) {
  obraActual = indice;
  fotoActual = 0;
  const obra = OBRAS[indice];
  $("#gallery-title").textContent = obra.titulo;
  thumbs.replaceChildren(
    ...obra.lista.map((src, j) => {
      const t = document.createElement("button");
      t.type = "button";
      t.setAttribute("aria-label", `Ver foto ${j + 1}`);
      t.innerHTML = `<img src="${src}" alt="" loading="lazy">`;
      t.onclick = () => mostrarFoto(j);
      return t;
    })
  );
  mostrarFoto(0);
  if (!gallery.open) {
    gallery.showModal();
    gallery.focus(); // así ningún botón queda marcado al abrir
  }
  document.body.style.overflow = "hidden";
}

function mostrarFoto(j) {
  const obra = OBRAS[obraActual];
  fotoActual = (j + obra.fotos) % obra.fotos;
  photo.src = obra.lista[fotoActual];
  photo.alt = `${obra.titulo}, foto ${fotoActual + 1}`;
  $("#photo-count").textContent = `${fotoActual + 1} / ${obra.fotos}`;
  thumbs.querySelectorAll("button").forEach((t, i) => {
    t.classList.toggle("selected", i === fotoActual);
    if (i === fotoActual) t.scrollIntoView({ block: "nearest", inline: "center" });
  });
  // Precarga la foto siguiente para que el cambio sea instantáneo.
  new Image().src = obra.lista[(fotoActual + 1) % obra.fotos];
}

function cerrarVisor() {
  if (vinoDeLaPagina) {
    vinoDeLaPagina = false;
    history.back(); // vuelve a la página; el botón "atrás" del celular hace lo mismo
  } else {
    history.replaceState(null, "", "#obras");
    if (gallery.open) gallery.close();
    $("#obras").scrollIntoView();
  }
}

// Cada obra tiene su propio link: .../#obra/la-alicia
function leerDireccion() {
  const m = location.hash.match(/^#obra\/(.+)$/);
  const indice = m ? OBRAS.findIndex((o) => o.id === decodeURIComponent(m[1])) : -1;
  if (indice >= 0) abrirObra(indice);
  else if (gallery.open) gallery.close();
}
window.addEventListener("hashchange", leerDireccion);
leerDireccion();

gallery.addEventListener("close", () => {
  document.body.style.overflow = "";
  if (location.hash.startsWith("#obra/")) cerrarVisor(); // se cerró con Esc
});

$("#close").onclick = cerrarVisor;
$("#prev").onclick = () => mostrarFoto(fotoActual - 1);
$("#next").onclick = () => mostrarFoto(fotoActual + 1);

document.addEventListener("keydown", (e) => {
  if (!gallery.open) return;
  if (e.key === "ArrowLeft") mostrarFoto(fotoActual - 1);
  if (e.key === "ArrowRight") mostrarFoto(fotoActual + 1);
});

// Deslizar con el dedo en el celular
let inicioX = null;
photo.addEventListener("touchstart", (e) => (inicioX = e.changedTouches[0].screenX), { passive: true });
photo.addEventListener("touchend", (e) => {
  if (inicioX === null) return;
  const dx = e.changedTouches[0].screenX - inicioX;
  if (Math.abs(dx) > 50) mostrarFoto(fotoActual + (dx < 0 ? 1 : -1));
  inicioX = null;
}, { passive: true });

// Compartir el link de la obra (en el celular abre WhatsApp y demás; en la compu lo copia)
$("#share").onclick = async () => {
  const obra = OBRAS[obraActual];
  const url = `${location.origin}${location.pathname}#obra/${obra.id}`;
  if (navigator.share) {
    try { await navigator.share({ title: `${obra.titulo} · ${SITIO.empresa}`, url }); } catch (_) {}
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    avisar("Link copiado");
  } catch (_) {
    avisar(url);
  }
};

function avisar(texto) {
  const toast = $("#toast");
  toast.textContent = texto;
  toast.classList.add("show");
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- Portada: fotos que pasan solas ---------- */

const slideshow = $(".slideshow");
const pause = $("#pause");
let slide = 0;
let pausado = matchMedia("(prefers-reduced-motion: reduce)").matches;

DESTACADAS.forEach((obra, j) => {
  const img = new Image();
  img.src = obra.portadaGrande;
  img.alt = "";
  img.className = "slide" + (j === 0 ? " active" : "");
  if (j > 0) img.loading = "lazy";
  slideshow.append(img);
});

function mostrarSlide() {
  const obra = DESTACADAS[slide];
  $("#hero-name").textContent = obra.titulo;
  $("#hero-name").href = `#obra/${obra.id}`;
  $("#slide-count").textContent = `${dosDigitos(slide + 1)} / ${dosDigitos(DESTACADAS.length)}`;
}
$("#hero-name").addEventListener("click", () => (vinoDeLaPagina = true));
mostrarSlide();

function actualizarBotonPausa() {
  pause.textContent = pausado ? "Reproducir" : "Pausar";
  pause.setAttribute("aria-label", pausado ? "Reproducir presentación" : "Pausar presentación");
}
actualizarBotonPausa();
pause.onclick = () => { pausado = !pausado; actualizarBotonPausa(); };

setInterval(() => {
  if (pausado || document.hidden || gallery.open || DESTACADAS.length < 2) return;
  slideshow.children[slide].classList.remove("active");
  slide = (slide + 1) % DESTACADAS.length;
  const siguiente = slideshow.children[slide];
  siguiente.loading = "eager";
  siguiente.classList.add("active");
  mostrarSlide();
}, 5000);

/* ---------- Contacto ---------- */

$("#contact-place").textContent = `${SITIO.empresa} · ${SITIO.localidad}`;
const links = [];
if (SITIO.whatsapp) {
  const msg = encodeURIComponent("Hola, vi sus obras en la web y quería hacer una consulta.");
  links.push(`<a class="main" href="https://wa.me/${SITIO.whatsapp}?text=${msg}" target="_blank" rel="noopener">Escribinos por WhatsApp</a>`);
}
if (SITIO.email) links.push(`<a href="mailto:${SITIO.email}">${SITIO.email}</a>`);
if (SITIO.instagram) links.push(`<a href="https://instagram.com/${SITIO.instagram}" target="_blank" rel="noopener">Instagram</a>`);
$("#contact-links").innerHTML = links.join("");
if (!links.length) {
  $("#contacto").hidden = true;
  document.querySelector(".nav-contact").hidden = true;
}
