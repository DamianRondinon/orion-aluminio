# Orion Aluminio · Sitio de obras

Página para mostrar las obras de Orion Aluminio. No necesita servidor ni base de datos:
son archivos que GitHub Pages publica tal cual.

```
index.html              ← la página
obras.js                ← lo único que hace falta editar (obras y fotos de la portada)
css/estilos.css         ← diseño
js/sitio.js             ← funcionamiento (grilla, visor de fotos, portada)
fotos/<obra>/01.webp…   ← una carpeta por obra; la 01 es la foto de la tarjeta
logo/                   ← logo OA (oa.png), nombre en SVG (nombre.svg y nombre-blanco.svg) e ícono
favicon-32.png, apple-touch-icon.png   ← íconos de la pestaña y del celular
compartir.jpg           ← imagen que aparece al mandar el link por WhatsApp
herramientas/           ← script para sumar obras
.nojekyll               ← le indica a GitHub que publique los archivos tal cual
```

---

## Subirlo a GitHub

El repositorio `orion-aluminio` ya tiene GitHub Pages activado. Estos pasos reemplazan todo lo
que hay ahora por esta versión.

**Con git (recomendado):**

```bash
git clone https://github.com/damianrondinon/orion-aluminio
cd orion-aluminio
git rm -r -q .
```

Ahora copiá adentro de la carpeta `orion-aluminio` todo el contenido de este zip
(incluido `.nojekyll`; en Windows, si no lo ves, activá *Vista → Elementos ocultos*). Después:

```bash
git add -A
git commit -m "Sitio final con logo nuevo"
git push
```

**Sin consola:** en GitHub, borrá los archivos y carpetas que hay en el repo, después
*Add file → Upload files* y arrastrá el contenido de esta carpeta. GitHub sube hasta 100 archivos
por vez: si se queja, subí primero la carpeta `fotos` y después el resto.

En uno o dos minutos se ve en `https://damianrondinon.github.io/orion-aluminio/`.
Si no aparece: *Settings → Pages → Deploy from a branch → main → / (root) → Save*.

---

## Cambiar las fotos de la portada

Arriba de todo pasan de fondo fotos de cinco obras. En `obras.js`, la obra con `destacada: 1`
sale primera, la `2` segunda, y así. Con `fotoPortada` elegís qué foto de esa obra se usa
(por ejemplo `fotoPortada: 10` usa la `10.webp`). Para sacar una obra de la portada, borrá su
`destacada`.

## Orden de la grilla

Las obras salen en la grilla en el mismo orden que en `obras.js`. La primera sale en grande.
Si la foto 01 de una obra es vertical, agregale `vertical: true` y ocupa dos filas.

## Sumar una obra

**Con el script.** Bajá de Drive la carpeta de la obra y, desde la carpeta del sitio, corré:

```bash
pip install pillow
python herramientas/agregar_obra.py "C:/Users/Damian/Downloads/Casa Nueva" --lugar "Quilmes"
```

Achica las fotos, las endereza si vienen del celular, les saca el marco blanco si lo tienen,
las guarda en `fotos/casa-nueva/` y suma la obra al final de `obras.js`. Si en la carpeta hay una foto llamada `portada.jpg`,
esa queda como portada. Podés pasarle varias carpetas juntas.

**A mano.** Creá `fotos/casa-nueva/` con las fotos numeradas `01.webp`, `02.webp`… y agregá una línea
en `obras.js`:

```js
{ nombre: "Casa Nueva", lugar: "Quilmes", carpeta: "casa-nueva", fotos: 12 },
```

Si las fotos son .jpg, agregá `formato: "jpg"` a la línea.

Para que una obra pase en la portada, poné `destacada: 1` (2, 3… es el orden),
y con `fotoPortada: 7` elegís qué foto se muestra ahí.

**Una obra que es un video.** Subí el video a YouTube y agregá una línea con el código del video
(lo que va después de `watch?v=` en el link) y `fotos: 0`. En la grilla sale con la imagen del
video y un botón de play, y al tocarla se reproduce en el visor:

```js
{ nombre: "Edificio Rivera Plaza", lugar: "", carpeta: "edificio-rivera-plaza", fotos: 0, youtube: "cbmvZO3QFjg" },
```

Cada obra tiene su propio link (por ejemplo `.../#obra/la-alicia`). El botón *Compartir* del visor
lo manda directo por WhatsApp desde el celular.

## Ver la página en tu compu

Doble clic en `index.html`.

---

## Ponerle dominio propio

1. **Comprar el dominio.** Un `.com.ar` se registra en [nic.ar](https://nic.ar) con clave fiscal.
   Un `.com` se compra en cualquier registrador (Namecheap, GoDaddy, etc.).

2. **Avisarle a GitHub.** En el repo: *Settings → Pages → Custom domain*, escribí
   `www.tudominio.com.ar` y *Save*. GitHub crea un archivo `CNAME` en el repo; antes de volver a
   subir cambios, hacé `git pull` para no borrarlo.

3. **Apuntar el dominio a GitHub (DNS).**
   NIC Argentina no tiene panel para cargar registros DNS: hay que *delegar* el dominio a un
   servicio de DNS. Cloudflare lo hace gratis:
   - Creá una cuenta en Cloudflare y agregá el dominio. Te va a dar dos *nameservers*.
   - En nic.ar, en tu dominio: *Delegar → Agregar una nueva delegación* y cargá esos dos.

   Después, en el panel de DNS (Cloudflare o el de tu registrador), cargá:

   | Tipo  | Nombre | Valor                        |
   |-------|--------|------------------------------|
   | CNAME | www    | `damianrondinon.github.io`   |
   | A     | @      | `185.199.108.153`            |
   | A     | @      | `185.199.109.153`            |
   | A     | @      | `185.199.110.153`            |
   | A     | @      | `185.199.111.153`            |

   En Cloudflare, dejá esos registros en *DNS only* (nube gris), así GitHub puede emitir el certificado.

4. **Esperar y activar HTTPS.** Los cambios de DNS pueden tardar hasta 24 h. Cuando GitHub muestre
   el dominio en verde, tildá *Enforce HTTPS*.

5. **Actualizar la vista previa de WhatsApp.** En `index.html`, cambiá en `og:url` y `og:image`
   la dirección `https://damianrondinon.github.io/orion-aluminio/` por `https://www.tudominio.com.ar/`.
