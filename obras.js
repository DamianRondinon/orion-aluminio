/*
  DATOS DEL SITIO — Orion Aluminio
  ================================
  Es el único archivo que hace falta tocar para cambiar textos de contacto
  o sumar obras.

  Fotos: cada obra tiene su carpeta dentro de /fotos, con las fotos
  numeradas 01.webp, 02.webp, 03.webp... La 01 es la portada.
  El script herramientas/agregar_obra.py arma la carpeta y la línea por vos.
*/

const SITIO = {
  empresa: "Orion Aluminio S.A.",
  lema: "Tecnología y diseño en aberturas.",
  localidad: "Quilmes, Buenos Aires",

  // Contacto. Si un dato queda vacío (""), ese botón no se muestra.
  whatsapp: "",   // Solo números, con código de país. Ej: "5491123456789"
  email: "",      // Ej: "ventas@orionaluminio.com.ar"
  instagram: "",  // Usuario sin @. Ej: "orionaluminio"
};

/*
  Cada obra:
    nombre     → como se muestra en la página
    lugar      → opcional, ciudad o barrio
    carpeta    → nombre de la carpeta dentro de /fotos
    fotos      → cuántas fotos hay en la carpeta
    destacada  → opcional, un número (1, 2, 3...) para que su foto de portada
                 aparezca arriba de todo, en ese orden
    fotoPortada → opcional, qué foto de la obra usar arriba de todo (si no, la 01)
    formato    → opcional, si las fotos no son .webp (ej: "jpg")

  El orden de esta lista es el orden en la página.
*/
const OBRAS = [
  { nombre: "Barrio Muelles",        lugar: "",         carpeta: "barrio-muelles",        fotos: 10, destacada: 5 },
  { nombre: "Casa Inside",           lugar: "",         carpeta: "casa-inside",           fotos: 8,  destacada: 1 },
  { nombre: "Casa FOA 2012",         lugar: "",         carpeta: "casa-foa-2012",         fotos: 9 },
  { nombre: "Vivienda unifamiliar",  lugar: "La Plata", carpeta: "vivienda-la-plata",     fotos: 7,  destacada: 3 },
  { nombre: "La Alicia",             lugar: "",         carpeta: "la-alicia",             fotos: 13, destacada: 2 },
  { nombre: "39 Suite",              lugar: "",         carpeta: "39-suite",              fotos: 5 },
  { nombre: "Spirit Barracas",       lugar: "",         carpeta: "spirit-barracas",       fotos: 10 },
  { nombre: "Fincas de San Vicente", lugar: "",         carpeta: "fincas-de-san-vicente", fotos: 10, destacada: 4 },
  // ↑ Las obras nuevas se agregan arriba de esta línea.
];


/* ---- De acá para abajo no hace falta tocar nada. ---- */

OBRAS.forEach((obra) => {
  const ext = obra.formato || "webp";
  obra.lista = Array.from({ length: obra.fotos }, (_, i) =>
    `fotos/${obra.carpeta}/${String(i + 1).padStart(2, "0")}.${ext}`
  );
  obra.portada = obra.lista[0];                                // foto de la tarjeta
  obra.portadaGrande = obra.lista[(obra.fotoPortada || 1) - 1] || obra.portada; // foto de arriba de todo
  obra.titulo = obra.lugar ? `${obra.nombre}, ${obra.lugar}` : obra.nombre;
  obra.id = obra.carpeta;
});

// Obras de la portada, en el orden elegido (si no hay ninguna marcada, usa las primeras).
const DESTACADAS = OBRAS.filter((o) => o.destacada).sort((a, b) => a.destacada - b.destacada);
if (!DESTACADAS.length) DESTACADAS.push(...OBRAS.slice(0, 5));
