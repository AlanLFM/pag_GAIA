# Sección "Cursos" — instrucciones de integración

Esta carpeta agrega al sitio del club una sección **Cursos**, empezando por el curso de **pandas 3.1** (14 unidades, 74 ejercicios con solución oculta, diagnóstico y proyecto final). Es un módulo independiente: **no modifica** `css/styles.css` ni `js/main.js`, y no usa librerías externas.

## 1. Copiar la carpeta

Copie la carpeta `cursos/` completa a la raíz del sitio, junto a `index.html`:

```
pag_GAIA-main/
├── index.html
├── historia.html
├── css/  js/  assets/
└── cursos/        ← nueva
```

## 2. Cambios en `index.html` (5 líneas)

**a) En `<head>`, después de la hoja de estilos del sitio:**

```html
  <link rel="stylesheet" href="css/styles.css">
  <link rel="stylesheet" href="cursos/cursos.css">      <!-- NUEVA -->
```

**b) En el menú del encabezado, a la izquierda de "Actividades":**

```html
      <nav class="site-nav" aria-label="Secciones del sitio">
        <a href="#cursos">Cursos</a>                     <!-- NUEVA -->
        <a href="#actividades">Actividades</a>
```

**c) La sección vacía, justo antes de la sección de Actividades** (el script la llena):

```html
    <section class="section" id="cursos"></section>     <!-- NUEVA -->

    <section class="section" id="actividades">
```

**d) En el menú del pie de página (opcional, para que coincida con el encabezado):**

```html
      <nav class="footer-nav" aria-label="Vuelve a las secciones">
        <a href="#cursos">Cursos</a>                     <!-- NUEVA -->
        <a href="#actividades">Actividades</a>
```

**e) Antes de `</body>`, después del script del sitio:**

```html
  <script src="js/main.js" defer></script>
  <script src="cursos/cursos.js" defer></script>        <!-- NUEVA -->
</body>
```

## 3. Cambios en `historia.html` (1 o 2 líneas)

En el menú del encabezado (y, si quiere, en el del pie), a la izquierda de "Actividades":

```html
        <a href="index.html#cursos">Cursos</a>           <!-- NUEVA -->
        <a href="index.html#actividades">Actividades</a>
```

## 4. Probar antes de publicar

Abra el sitio con un servidor local (no con doble clic, porque algunos navegadores bloquean scripts en `file://`):

```bash
cd pag_GAIA-main
python3 -m http.server 8000
```

Visite `http://localhost:8000/` y compruebe que:

- "Cursos" aparece en el menú y lleva a la sección.
- Al abrir **pandas 3.1 desde cero** se ven las 14 unidades.
- En un ejercicio, "Ver solución" despliega el código, la salida y la explicación.
- Desde `historia.html`, el enlace "Cursos" regresa a la sección.

## 5. Aviso importante sobre la versión del sitio

Estas instrucciones se escribieron sobre la versión del sitio del **19 de noviembre de 2026**. Si el menú o las secciones cambiaron después, ponga las líneas en el lugar equivalente de su versión actual: el enlace "Cursos" a la izquierda de "Actividades" y la `<section id="cursos">` donde quiera que aparezca la sección. La carpeta `cursos/` funciona igual en cualquier versión.

## 6. Cómo funciona

| Archivo | Para qué sirve |
|---|---|
| `cursos.css` | Estilos. Todas las clases empiezan por `gc-` y reutilizan las variables de color y tipografía del sitio (`--paper`, `--ink`, `--blue`, `--font-mono`…). |
| `cursos.js` | Dibuja el catálogo, el curso y cada unidad dentro de `#cursos`. Usa rutas con `#`: `#cursos`, `#cursos/pandas`, `#cursos/pandas/u03`, que se pueden compartir como enlaces. |
| `data/index.js` | Catálogo de cursos (título, descripción, créditos de los datos). |
| `data/pandas.js` | Contenido del curso de pandas. **Generado automáticamente**: no se edita a mano. Solo se descarga cuando alguien abre el curso, así que no hace más lenta la página de inicio. |
| `notebooks/u00.ipynb` … `u13.ipynb` | Un cuaderno de Colab por unidad, con la teoría, los enunciados (sin soluciones) y un **comprobador automático**: tras cada ejercicio, la celda `comprobar("u04-e01")` le dice al alumno si su resultado coincide (✅) o qué revisar (⚠️). Compara valores, no texto; no califica ni envía datos. Se descargan desde cada unidad. |

La casilla "lo resolví" de cada ejercicio se guarda solo en el navegador del alumno (`localStorage`); no se envía a ningún servidor.

## 7. Agregar un curso nuevo

1. Prepare su contenido con la misma estructura que `data/pandas.js` (`window.GAIA_CURSOS_DATA["<id>"] = {...}`).
2. Añada su entrada en `data/index.js`, con `"estado": "disponible"` y `"datos": "data/<id>.js"`. Con `"estado": "proximamente"` aparece en el catálogo como "próximamente", sin enlace.

## 8. Cómo quitarlo

Borre las líneas marcadas como `NUEVA` y la carpeta `cursos/`. El sitio vuelve a quedar exactamente como estaba.

## 9. Créditos de los datos

- **Palmer Penguins**: K. B. Gorman y Palmer Station Antarctica LTER, licencia CC0. Gorman, Williams y Fraser (2014), *PLoS ONE* 9(3): e90081.
- **UCI Adult**: Becker y Kohavi (1996), UCI Machine Learning Repository, DOI 10.24432/C5XW20, licencia CC BY 4.0.
- **Tablas sintéticas**: datos ficticios creados por el club.

Material del curso verificado en Google Colab (pandas 3.1.2) el 3 de diciembre de 2026: 74 de 74 soluciones correctas. Las autocomprobaciones (73 ejercicios y 12 preguntas de diagnóstico) se probaron ejecutando los 14 cuadernos completos en un kernel de Jupyter con pandas 3.1.1: todas aceptan la solución y rechazan el código sin resolver; además, 306 variantes incorrectas realistas son rechazadas.
