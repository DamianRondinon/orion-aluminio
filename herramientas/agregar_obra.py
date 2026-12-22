"""
Agrega una o más obras al sitio de Orion Aluminio.

Toma una carpeta con las fotos de una obra (por ejemplo, la que bajás de Drive),
las achica para la web, las guarda como fotos/<nombre-de-la-obra>/01.webp, 02.webp...
y suma la obra al final de la lista en obras.js.

Uso (desde la carpeta del sitio):

    python herramientas/agregar_obra.py "C:/Users/Damian/Downloads/Casa Nueva"
    python herramientas/agregar_obra.py "Descargas/Casa Nueva" --nombre "Casa Nueva" --lugar "Quilmes"
    python herramientas/agregar_obra.py "Descargas/Obras/Casa A" "Descargas/Obras/Casa B"

En Windows, si "python" no anda, probá con "py".

- El nombre de la obra es el de la carpeta, salvo que pongas --nombre.
- La portada es la foto cuyo nombre empieza con "portada" (ej: portada.jpg).
  Si no hay ninguna, se usa la primera por orden alfabético.
- Acepta .jpg, .jpeg, .png y .webp. Las fotos .heic del iPhone necesitan
  además: pip install pillow-heif

Necesita Pillow:  pip install pillow
"""

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("Falta Pillow. Instalalo con:  pip install pillow")

try:
    import pillow_heif  # opcional, para fotos .heic

    pillow_heif.register_heif_opener()
    EXTENSIONES = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}
except ImportError:
    EXTENSIONES = {".jpg", ".jpeg", ".png", ".webp"}

LADO_MAXIMO = 1800  # px del lado más largo
CALIDAD = 82
RAIZ = Path(__file__).resolve().parent.parent
MARCA = "// ↑ Las obras nuevas se agregan arriba de esta línea."


def a_carpeta(nombre: str) -> str:
    """'Casa Nueva - Quilmes' -> 'casa-nueva-quilmes'"""
    texto = unicodedata.normalize("NFKD", nombre).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", texto.lower()).strip("-") or "obra"


def orden_natural(ruta: Path):
    return [int(p) if p.isdigit() else p.lower() for p in re.split(r"(\d+)", ruta.stem)]


def sacar_marco_blanco(im):
    """Recorta el marco blanco liso que traen algunas fotos (las de revista, por ejemplo).
    Solo recorta si el blanco está en dos lados opuestos, así no le come el cielo a una foto."""
    caja = im.convert("L").point(lambda v: 255 if v < 245 else 0).getbbox()
    if not caja:
        return im
    ancho, alto = im.size
    x0, y0, x1, y1 = caja
    margen_x, margen_y = ancho * 0.01, alto * 0.01
    arriba_y_abajo = y0 > margen_y and alto - y1 > margen_y
    costados = x0 > margen_x and ancho - x1 > margen_x
    if not (arriba_y_abajo or costados) or (x1 - x0) * (y1 - y0) < ancho * alto * 0.3:
        return im
    return im.crop(caja)


def fotos_de(carpeta: Path):
    fotos = sorted(
        (f for f in carpeta.iterdir() if f.is_file() and f.suffix.lower() in EXTENSIONES),
        key=orden_natural,
    )
    portada = [f for f in fotos if f.stem.lower().startswith("portada")]
    resto = [f for f in fotos if f not in portada]
    return portada + resto


def agregar(carpeta: Path, nombre: str, lugar: str, reemplazar: bool):
    if not carpeta.is_dir():
        print(f"  ✗ No encuentro la carpeta: {carpeta}")
        return None

    fotos = fotos_de(carpeta)
    if not fotos:
        print(f"  ✗ {carpeta.name}: no hay fotos .jpg, .png o .webp adentro")
        return None

    slug = a_carpeta(nombre)
    destino = RAIZ / "fotos" / slug
    if destino.exists() and not reemplazar:
        print(f"  ✗ Ya existe fotos/{slug}. Usá otro --nombre o agregá --reemplazar")
        return None
    destino.mkdir(parents=True, exist_ok=True)
    for vieja in destino.glob("*.webp"):
        vieja.unlink()

    print(f"  {nombre}: {len(fotos)} fotos → fotos/{slug}/")
    guardadas = 0
    for foto in fotos:
        try:
            with Image.open(foto) as im:
                im = ImageOps.exif_transpose(im)  # endereza las fotos del celular
                im = sacar_marco_blanco(im.convert("RGB"))
                im.thumbnail((LADO_MAXIMO, LADO_MAXIMO), Image.LANCZOS)
                guardadas += 1
                im.save(destino / f"{guardadas:02d}.webp", "WEBP", quality=CALIDAD, method=6)
        except Exception as error:  # una foto rota no frena todo
            print(f"    ! Salteo {foto.name}: {error}")

    if not guardadas:
        print("  ✗ No se pudo guardar ninguna foto")
        return None

    linea = (
        f"  {{ nombre: {json.dumps(nombre, ensure_ascii=False)}, "
        f"lugar: {json.dumps(lugar, ensure_ascii=False)}, "
        f'carpeta: "{slug}", fotos: {guardadas} }},'
    )
    return slug, linea


def main():
    parser = argparse.ArgumentParser(description="Agrega obras al sitio de Orion Aluminio.")
    parser.add_argument("carpetas", nargs="+", help="carpeta(s) con las fotos de cada obra")
    parser.add_argument("--nombre", help="nombre de la obra (si no, el de la carpeta)")
    parser.add_argument("--lugar", default="", help="ciudad o barrio (opcional)")
    parser.add_argument("--reemplazar", action="store_true", help="pisa las fotos si la obra ya existe")
    args = parser.parse_args()

    if args.nombre and len(args.carpetas) > 1:
        sys.exit("--nombre sirve para una sola carpeta a la vez.")

    archivo = RAIZ / "obras.js"
    texto = archivo.read_text(encoding="utf-8")
    if MARCA not in texto:
        sys.exit(f"No encuentro en obras.js la línea:\n  {MARCA}\nVolvé a ponerla al final de la lista.")

    nuevas = []
    for c in args.carpetas:
        carpeta = Path(c).expanduser()
        resultado = agregar(carpeta, args.nombre or carpeta.name, args.lugar, args.reemplazar)
        if not resultado:
            continue
        slug, linea = resultado
        if f'carpeta: "{slug}"' in texto:
            print("    La obra ya estaba en obras.js: si cambió la cantidad de fotos, corregila ahí.")
            continue
        nuevas.append(linea)

    if nuevas:
        texto = texto.replace(f"  {MARCA}", "\n".join(nuevas) + f"\n  {MARCA}")
        archivo.write_text(texto, encoding="utf-8")
        print(f"\nListo: sumé {len(nuevas)} obra(s) al final de obras.js.")
        print("Abrí obras.js si querés cambiarle el nombre, el lugar o el orden.")


if __name__ == "__main__":
    main()
