/*
  DATOS DEL SITIO — Orion Aluminio
  ================================
  Es el único archivo que hace falta tocar para sumar obras o cambiar
  las fotos de la portada.

  Fotos: cada obra tiene su carpeta dentro de /fotos, con las fotos
  numeradas 01.webp, 02.webp, 03.webp... La 01 es la portada de la obra.
  El script herramientas/agregar_obra.py arma la carpeta y la línea por vos.
*/

const SITIO = {
  empresa: "Orion Aluminio",
  lema: "Tecnología y diseño en aberturas.",
};

/*
  Cada obra:
    nombre      → como se muestra en la página
    lugar       → opcional, ciudad o barrio (se muestra debajo del nombre)
    carpeta     → nombre de la carpeta dentro de /fotos
    fotos       → cuántas fotos hay en la carpeta
    destacada   → opcional, un número (1, 2, 3...) para que una foto de la obra
                  pase de fondo arriba de todo, en ese orden
    fotoPortada → opcional, qué foto de la obra pasa arriba de todo (si no, la 01)
    vertical    → opcional, true si la foto 01 es vertical: en la grilla ocupa dos filas
    formato     → opcional, si las fotos no son .webp (ej: "jpg")
    youtube     → opcional, para una obra que es un video: el código del video de YouTube
                  (lo que va después de "watch?v=" en el link). Con fotos: 0.

  El orden de esta lista es el orden en la grilla. La primera obra sale en grande.
*/
const OBRAS = [
  { nombre: "La Alicia",             lugar: "",                   carpeta: "la-alicia",                   fotos: 13, destacada: 4, fotoPortada: 10 },
  { nombre: "Barrio Muelles",        lugar: "",                   carpeta: "barrio-muelles",              fotos: 10 },
  { nombre: "39 Suite",              lugar: "",                   carpeta: "39-suite",                    fotos: 5,  vertical: true },
  { nombre: "Casa Inside",           lugar: "",                   carpeta: "casa-inside",                 fotos: 8,  destacada: 2 },
  { nombre: "Vivienda unifamiliar",  lugar: "La Plata",           carpeta: "vivienda-la-plata",           fotos: 7,  destacada: 5 },
  { nombre: "Fincas de San Vicente", lugar: "",                   carpeta: "fincas-de-san-vicente",       fotos: 10, destacada: 3 },
  { nombre: "Casa FOA 2012",         lugar: "",                   carpeta: "casa-foa-2012",               fotos: 9,  destacada: 1, fotoPortada: 3 },
  { nombre: "Spirit Barracas",       lugar: "",                   carpeta: "spirit-barracas",             fotos: 10 },
  { nombre: "Galería Calvaresi",     lugar: "",                   carpeta: "galeria-calvaresi",           fotos: 8 },
  { nombre: "Panadería de Pablo Massey", lugar: "",               carpeta: "panaderia-de-pablo-massey",   fotos: 14 },
  { nombre: "Vivienda unifamiliar",  lugar: "Lomas de City Bell", carpeta: "vivienda-lomas-de-city-bell", fotos: 7 },
  { nombre: "Edificio Rivera Plaza", lugar: "",                   carpeta: "edificio-rivera-plaza",       fotos: 0,  youtube: "cbmvZO3QFjg" },
  // ↑ Las obras nuevas se agregan arriba de esta línea.
];


/* ---- De acá para abajo no hace falta tocar nada. ---- */

OBRAS.forEach((obra) => {
  const ext = obra.formato || "webp";
  obra.lista = Array.from({ length: obra.fotos }, (_, i) =>
    `fotos/${obra.carpeta}/${String(i + 1).padStart(2, "0")}.${ext}`
  );
  obra.portada = obra.youtube                                  // foto de la grilla
    ? `https://i.ytimg.com/vi/${obra.youtube}/maxresdefault.jpg`
    : obra.lista[0];
  obra.portadaGrande = obra.lista[(obra.fotoPortada || 1) - 1] || obra.portada; // foto de arriba de todo
  obra.titulo = obra.lugar ? `${obra.nombre}, ${obra.lugar}` : obra.nombre;
  obra.id = obra.carpeta;
});

// Obras de la portada, en el orden elegido (si no hay ninguna marcada, usa las primeras).
const DESTACADAS = OBRAS.filter((o) => o.destacada).sort((a, b) => a.destacada - b.destacada);
if (!DESTACADAS.length) DESTACADAS.push(...OBRAS.slice(0, 5));
