# Orion Aluminio · Sitio de obras

Página para mostrar las obras de Orion Aluminio S.A. No necesita servidor ni base de datos:
son archivos que GitHub Pages publica tal cual.

```
index.html              ← la página
obras.js                ← lo único que hace falta editar (contacto y lista de obras)
css/estilos.css         ← diseño
js/sitio.js             ← funcionamiento (grilla, visor de fotos, portada)
fotos/<obra>/01.webp…   ← una carpeta por obra; la 01 es la foto de la tarjeta
logo/                   ← logo en SVG y PNG, azul y blanco, símbolo e ícono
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

## Cambiar el contacto

En `obras.js`, completá `whatsapp`, `email` o `instagram`. Lo que quede vacío (`""`) no se muestra.
El WhatsApp va solo con números y con el código de país, por ejemplo `"5491123456789"`.
Mientras estén todos vacíos, la sección de contacto no aparece.

## Sumar una obra

**Con el script.** Bajá de Drive la carpeta de la obra y, desde la carpeta del sitio, corré:

```bash
pip install pillow
python herramientas/agregar_obra.py "C:/Users/Damian/Downloads/Casa Nueva" --lugar "Quilmes"
```

Achica las fotos, las endereza si vienen del celular, las guarda en `fotos/casa-nueva/`
y suma la obra al final de `obras.js`. Si en la carpeta hay una foto llamada `portada.jpg`,
esa queda como portada. Podés pasarle varias carpetas juntas.

**A mano.** Creá `fotos/casa-nueva/` con las fotos numeradas `01.webp`, `02.webp`… y agregá una línea
en `obras.js`:

```js
{ nombre: "Casa Nueva", lugar: "Quilmes", carpeta: "casa-nueva", fotos: 12 },
```

Si las fotos son .jpg, agregá `formato: "jpg"` a la línea.

Para que una obra pase en la portada, poné `destacada: 1` (2, 3… es el orden),
y con `fotoPortada: 7` elegís qué foto se muestra ahí.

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
