// Orion Aluminio — funcionamiento del sitio
// Los datos (obras y fotos) vienen de obras.js.

const $ = (sel) => document.querySelector(sel);

const gallery = $("#gallery");
const photo = $("#photo");
const thumbs = $("#thumbs");
const video = $("#video");
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");

let obraActual = 0;
let fotoActual = 0;
let vinoDeLaPagina = false; // true si el visor se abrió tocando una obra (y no desde un link directo)

/* ---------- Menú del celular ---------- */

const cabecera = $(".top");
const menuBtn = $(".menu-btn");

function abrirMenu(abrir) {
  cabecera.classList.toggle("abierto", abrir);
  menuBtn.setAttribute("aria-expanded", String(abrir));
  menuBtn.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
}
menuBtn.onclick = () => abrirMenu(!cabecera.classList.contains("abierto"));
document.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => abrirMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cabecera.classList.contains("abierto")) { abrirMenu(false); menuBtn.focus(); }
});

/* ---------- Grilla de obras ---------- */

OBRAS.forEach((obra, i) => {
  const card = document.createElement("a");
  card.className = "tile" + (i === 0 ? " grande" : obra.vertical ? " alta" : "") + (obra.youtube ? " es-video" : "");
  card.href = `#obra/${obra.id}`;
  card.setAttribute("aria-label", obra.youtube ? `${obra.titulo}, ver el video` : `${obra.titulo}, ver las ${obra.fotos} fotos`);
  card.innerHTML = `
    <img src="${obra.portada}" alt="" loading="lazy">
    ${obra.youtube ? '<span class="play" aria-hidden="true"></span>' : ""}
    <div class="pie">
      <h3>${obra.nombre}</h3>
      <span${obra.lugar ? ' class="lugar"' : ""}>${obra.lugar || (obra.youtube ? "Video" : `${obra.fotos} fotos`)}</span>
    </div>`;
  if (obra.youtube) {
    // Si el video no tiene la imagen grande, usa la chica.
    card.querySelector("img").addEventListener("error", (e) => {
      e.target.src = `https://i.ytimg.com/vi/${obra.youtube}/hqdefault.jpg`;
    }, { once: true });
  }
  card.addEventListener("click", () => (vinoDeLaPagina = true));
  $("#grid").append(card);
});

/* ---------- Visor de fotos ---------- */

function abrirObra(indice) {
  obraActual = indice;
  fotoActual = 0;
  const obra = OBRAS[indice];
  $("#gallery-title").textContent = obra.titulo;
  gallery.classList.toggle("es-video", Boolean(obra.youtube));
  photo.hidden = Boolean(obra.youtube);
  video.hidden = !obra.youtube;
  if (obra.youtube) {
    thumbs.replaceChildren();
    photo.removeAttribute("src");
    video.title = `Video de ${obra.titulo}`;
    video.src = `https://www.youtube-nocookie.com/embed/${obra.youtube}?rel=0&playsinline=1&autoplay=1`;
    $("#photo-count").textContent = "Video";
  } else {
    pararVideo();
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
  }
  if (!gallery.open) {
    gallery.showModal();
    gallery.focus(); // así ningún botón queda marcado al abrir
  }
  document.body.style.overflow = "hidden";
}

function mostrarFoto(j) {
  const obra = OBRAS[obraActual];
  if (!obra.fotos) return; // las obras en video no tienen fotos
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

// Corta el video al cerrar o al pasar a otra obra.
function pararVideo() {
  if (video.hasAttribute("src")) video.removeAttribute("src");
}

gallery.addEventListener("close", () => {
  document.body.style.overflow = "";
  pararVideo();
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

/* ---------- Portada: fotos de obras que pasan solas ---------- */

const slideshow = $(".slideshow");
const heroName = $("#hero-name");
let slide = 0;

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
  heroName.textContent = obra.titulo;
  heroName.href = `#obra/${obra.id}`;
  heroName.setAttribute("aria-label", `Ver la obra ${obra.titulo}`);
}
heroName.addEventListener("click", () => (vinoDeLaPagina = true));
mostrarSlide();

// Pasa sola cada 5 segundos. No se mueve si la persona pidió menos movimiento en su equipo,
// ni mientras está mirando una obra o la pestaña está escondida.
setInterval(() => {
  if (sinMovimiento.matches || document.hidden || gallery.open || DESTACADAS.length < 2) return;
  slideshow.children[slide].classList.remove("active");
  slide = (slide + 1) % DESTACADAS.length;
  const siguiente = slideshow.children[slide];
  siguiente.loading = "eager";
  siguiente.classList.add("active");
  mostrarSlide();
}, 5000);

/* ---------- Pie ---------- */

$("#anio").textContent = new Date().getFullYear();
