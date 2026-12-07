/* =========================================================
   Sección "Cursos" del club GAIA
   - Se monta en <section id="cursos"></section> de index.html.
   - Rutas por hash:  #cursos            → catálogo
                      #cursos/pandas     → portada del curso
                      #cursos/pandas/u03 → una unidad
   - Los datos de cada curso (data/<id>.js) se cargan solo al abrirlo.
   - Sin dependencias externas.
   ========================================================= */
(function () {
  "use strict";

  var script = document.currentScript;
  var BASE = script ? script.src.replace(/[^\/]*$/, "") : "cursos/";
  var section = document.getElementById("cursos");
  if (!section) return;

  var root = document.createElement("div");
  root.className = "wrap gc-root";
  section.innerHTML = "";
  section.appendChild(root);

  var cargados = {};
  var rutaActual = null;
  var reducirMovimiento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- utilidades ---------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function cargarScript(src) {
    if (cargados[src]) return cargados[src];
    cargados[src] = new Promise(function (ok, mal) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = function () { delete cargados[src]; mal(new Error("No se pudo cargar " + src)); };
      document.head.appendChild(s);
    });
    return cargados[src];
  }

  function guardado(clave, valor) {
    try {
      if (valor === undefined) return window.localStorage.getItem(clave) === "1";
      if (valor) window.localStorage.setItem(clave, "1");
      else window.localStorage.removeItem(clave);
    } catch (e) { /* almacenamiento no disponible: se ignora */ }
    return false;
  }

  function copiar(texto, boton) {
    function listo() {
      var antes = boton.textContent;
      boton.textContent = "copiado";
      setTimeout(function () { boton.textContent = antes; }, 1400);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(texto).then(listo, function () { copiarRespaldo(texto); listo(); });
    } else {
      copiarRespaldo(texto);
      listo();
    }
  }

  function copiarRespaldo(texto) {
    var t = document.createElement("textarea");
    t.value = texto;
    t.setAttribute("readonly", "");
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    try { document.execCommand("copy"); } catch (e) { /* sin acceso al portapapeles */ }
    document.body.removeChild(t);
  }

  /* ---------- Markdown mínimo (lo que usa el contenido del curso) ---------- */

  function enLinea(s) {
    var codigos = [];
    s = s.replace(/`([^`]+)`/g, function (_, c) { codigos.push(c); return "\u0000" + (codigos.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>");
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, i) { return "<code>" + esc(codigos[+i]) + "</code>"; });
    return s;
  }

  function bloqueCodigo(codigo, opciones) {
    opciones = opciones || {};
    var clase = "gc-code" + (opciones.salida ? " gc-code--out" : "");
    var boton = opciones.salida ? "" : '<button class="gc-copy" type="button" data-copy>copiar</button>';
    return '<div class="' + clase + '">' + boton + "<pre><code>" + esc(codigo.replace(/\s+$/, "")) + "</code></pre></div>";
  }

  function md(texto) {
    var lineas = String(texto || "").replace(/\r/g, "").split("\n");
    var out = [];
    var i = 0;
    function esTabla(l) { return /^\s*\|.*\|\s*$/.test(l); }
    while (i < lineas.length) {
      var l = lineas[i];
      if (/^\s*```/.test(l)) {
        var cod = [];
        i++;
        while (i < lineas.length && !/^\s*```/.test(lineas[i])) { cod.push(lineas[i]); i++; }
        i++;
        out.push(bloqueCodigo(cod.join("\n")));
        continue;
      }
      if (/^\s*$/.test(l)) { i++; continue; }
      var h = l.match(/^(#{1,6})\s+(.*)$/);
      if (h) {
        var nivel = Math.min(6, h[1].length + 3);
        out.push("<h" + nivel + ">" + enLinea(h[2]) + "</h" + nivel + ">");
        i++;
        continue;
      }
      if (esTabla(l) && i + 1 < lineas.length && /^\s*\|[\s:|-]+\|\s*$/.test(lineas[i + 1])) {
        var celdas = function (f) { return f.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); };
        var cab = celdas(l);
        var filas = [];
        i += 2;
        while (i < lineas.length && esTabla(lineas[i])) { filas.push(celdas(lineas[i])); i++; }
        out.push("<table><thead><tr>" + cab.map(function (c) { return "<th>" + enLinea(c) + "</th>"; }).join("") +
          "</tr></thead><tbody>" + filas.map(function (f) {
            return "<tr>" + f.map(function (c) { return "<td>" + enLinea(c) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table>");
        continue;
      }
      if (/^\s*([-*]|\d+[.)])\s+/.test(l)) {
        var ordenada = /^\s*\d+[.)]\s+/.test(l);
        var items = [];
        while (i < lineas.length && /^\s*([-*]|\d+[.)])\s+/.test(lineas[i])) {
          var item = lineas[i].replace(/^\s*([-*]|\d+[.)])\s+/, "");
          i++;
          while (i < lineas.length && /^\s{2,}\S/.test(lineas[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lineas[i]) && !/^\s*```/.test(lineas[i])) {
            item += " " + lineas[i].trim();
            i++;
          }
          items.push("<li>" + enLinea(item) + "</li>");
        }
        var etiqueta = ordenada ? "ol" : "ul";
        out.push("<" + etiqueta + ">" + items.join("") + "</" + etiqueta + ">");
        continue;
      }
      if (/^>\s?/.test(l)) {
        var cita = [];
        while (i < lineas.length && /^>\s?/.test(lineas[i])) { cita.push(lineas[i].replace(/^>\s?/, "")); i++; }
        out.push("<blockquote>" + md(cita.join("\n")) + "</blockquote>");
        continue;
      }
      var parrafo = [l.trim()];
      i++;
      while (i < lineas.length && !/^\s*$/.test(lineas[i]) && !/^\s*```/.test(lineas[i]) &&
             !/^#{1,6}\s/.test(lineas[i]) && !/^\s*([-*]|\d+[.)])\s+/.test(lineas[i]) && !esTabla(lineas[i])) {
        parrafo.push(lineas[i].trim());
        i++;
      }
      out.push("<p>" + enLinea(parrafo.join(" ")) + "</p>");
    }
    return '<div class="gc-md">' + out.join("\n") + "</div>";
  }

  /* ---------- vistas ---------- */

  function titulo(texto) {
    return '<h2 class="section-title">' + esc(texto) + "</h2>";
  }

  function vistaCatalogo() {
    var idx = window.GAIA_CURSOS_INDEX || { cursos: [] };
    var tarjetas = idx.cursos.map(function (c) {
      if (c.estado !== "disponible") {
        return '<div class="gc-card gc-card--soon"><p class="gc-tag">&gt; ' + esc(c.etiqueta) + "</p><h3>" + esc(c.titulo) +
          "</h3><p>" + esc(c.descripcion) + '</p><span class="gc-go">próximamente</span></div>';
      }
      return '<a class="gc-card" href="#cursos/' + esc(c.id) + '"><p class="gc-tag">&gt; ' + esc(c.etiqueta) + "</p><h3>" +
        esc(c.titulo) + "</h3><p>" + esc(c.descripcion) + '</p><span class="gc-go">abrir curso →</span></a>';
    }).join("");
    root.innerHTML = titulo("Cursos") + '<p class="gc-intro">' + esc(idx.intro || "") + '</p><div class="gc-catalog">' + tarjetas + "</div>";
  }

  function migas(curso, unidad) {
    var partes = ['<a href="#cursos">cursos</a>'];
    if (unidad) partes.push('<a href="#cursos/' + esc(curso.curso) + '">' + esc(curso.curso) + "</a>");
    else partes.push(esc(curso.curso));
    if (unidad) partes.push(esc(unidad.id));
    return '<p class="gc-crumbs">' + partes.join(" / ") + "</p>";
  }

  function bloquePreparacion(curso) {
    return '<div class="gc-setup"><p><strong>Antes de cada sesión en Google Colab</strong></p><ol>' +
      "<li>Abra un cuaderno nuevo y ejecute esta celda:</li></ol>" + bloqueCodigo(curso.celda_inicial) +
      '<ol start="2"><li>Use <em>Entorno de ejecución → Reiniciar sesión</em> y solo después escriba <code>import pandas as pd</code>.</li>' +
      "<li>El aviso rojo de pip sobre <code>google-colab … requires pandas==2.2.3</code> es esperado y no impide trabajar.</li></ol></div>";
  }

  function vistaPortada(meta, curso) {
    var filas = curso.unidades.map(function (u) {
      var n = (u.ejercicios || []).length;
      var extra = u.id === "u00" ? "diagnóstico" : (u.id === "u13" ? "proyecto" : n + " ejercicios");
      return '<a class="gc-card" href="#cursos/' + esc(curso.curso) + "/" + esc(u.id) + '"><p class="gc-tag">&gt; ' +
        esc(u.id) + " · " + extra + "</p><h3>" + esc(u.titulo) + "</h3></a>";
    }).join("");
    var creditos = (meta.creditos || []).map(function (c) { return "<li>" + enLinea(c) + "</li>"; }).join("");
    root.innerHTML = titulo("Cursos") + migas(curso) +
      '<div class="gc-course-head"><h3>' + esc(meta.titulo) + '</h3><p class="gc-intro">' + esc(meta.descripcion_larga || meta.descripcion) + "</p></div>" +
      bloquePreparacion(curso) +
      '<p class="gc-block-title">Unidades</p><div class="gc-catalog">' + filas + "</div>" +
      (creditos ? '<p class="gc-block-title">Créditos de los datos</p><div class="gc-md"><ul>' + creditos + "</ul></div>" : "");
  }

  function tarjetaEjercicio(e) {
    var id = "gc-" + e.id;
    var opciones = (e.opciones || []).length ?
      '<ul class="gc-options">' + e.opciones.map(function (o, k) {
        return "<li><b>" + String.fromCharCode(97 + k) + ")</b>" + enLinea(o) + "</li>";
      }).join("") + "</ul>" : "";
    var pistas = (e.pistas || []).map(function (p, k) {
      return '<details class="gc-reveal"><summary>Ver pista ' + (k + 1) + "</summary><div>" + md(p) + "</div></details>";
    }).join("");
    var respuesta = e.respuesta_correcta ? '<div class="gc-answer"><strong>Respuesta:</strong> ' + enLinea(e.respuesta_correcta) + "</div>" : "";
    var salida = e.salida_esperada ? '<p class="gc-label">Salida' + (e.salida_variable ? " (puede variar en su equipo)" : "") + "</p>" +
      bloqueCodigo(e.salida_esperada, { salida: true }) : "";
    var hecho = guardado("gaia-cursos:" + e.id);
    return '<article class="gc-ex" id="' + esc(id) + '">' +
      '<div class="gc-ex-head"><span class="gc-ex-id">' + esc(e.id) + "</span><h4>" + esc(e.titulo) + '</h4><div class="gc-badges">' +
      '<span class="gc-badge gc-badge--' + esc(e.dificultad) + '">' + esc(e.dificultad) + '</span><span class="gc-badge">' + esc(e.formato) + "</span></div></div>" +
      '<p class="gc-objective">Objetivo: ' + esc(e.objetivo) + "</p>" +
      md(e.enunciado_md) +
      (e.codigo_inicial ? '<p class="gc-label">Código inicial</p>' + bloqueCodigo(e.codigo_inicial) : "") +
      (e.comprobable ? '<p class="gc-check">En el cuaderno de la unidad, compruebe su resultado con <code>comprobar("' + esc(e.id) + '")</code>.</p>' : "") +
      opciones + pistas +
      '<details class="gc-reveal gc-reveal--sol"><summary>Ver solución</summary><div>' + respuesta +
      bloqueCodigo(e.solucion) + salida + '<p class="gc-label">Explicación</p>' + md(e.explicacion_md) + "</div></details>" +
      '<label class="gc-done"><input type="checkbox" data-done="' + esc(e.id) + '"' + (hecho ? " checked" : "") + "> lo resolví</label>" +
      "</article>";
  }

  function bloqueDiagnostico(preguntas) {
    return '<p class="gc-block-title">Diagnóstico (voluntario)</p>' + preguntas.map(function (q) {
      var ops = (q.opciones || []).length ? '<ul class="gc-options">' + q.opciones.map(function (o, k) {
        return "<li><b>" + String.fromCharCode(97 + k) + ")</b>" + enLinea(o) + "</li>";
      }).join("") + "</ul>" : "";
      return '<article class="gc-ex"><div class="gc-ex-head"><span class="gc-ex-id">' + esc(q.id) + "</span><h4>" + esc(q.competencia || "") +
        "</h4></div>" + md(q.pregunta_md) + (q.codigo ? bloqueCodigo(q.codigo) : "") + ops +
        (q.comprobable ? '<p class="gc-check">En el cuaderno: <code>respuesta = "…"</code> y luego <code>comprobar("' + esc(q.id) + '")</code>.</p>' : "") +
        '<details class="gc-reveal gc-reveal--sol"><summary>Ver respuesta</summary><div><div class="gc-answer"><strong>Respuesta:</strong> ' +
        enLinea(q.respuesta) + "</div>" + md(q.explicacion_md) +
        (q.repaso ? '<p>Repaso: <a href="' + esc(q.repaso.url) + '" target="_blank" rel="noopener noreferrer">' + esc(q.repaso.titulo) + "</a></p>" : "") +
        "</div></details></article>";
    }).join("");
  }

  function bloqueProyecto(p) {
    var datos = (p.opciones_datos || []).map(function (o) {
      return "<tr><td><strong>" + enLinea(o.nombre) + "</strong></td><td>" + enLinea(o.licencia) + "</td><td>" + esc(o.estado) +
        '</td><td><a href="' + esc(o.url) + '" target="_blank" rel="noopener noreferrer">enlace</a></td></tr>';
    }).join("");
    var rubrica = (p.rubrica || []).map(function (r) {
      var n = r.niveles || {};
      return "<tr><td><strong>" + esc(r.criterio) + "</strong></td><td>" + esc(r.peso) + " %</td><td>" + enLinea(n.excelente) +
        "</td><td>" + enLinea(n.suficiente) + "</td><td>" + enLinea(n.insuficiente) + "</td></tr>";
    }).join("");
    return '<p class="gc-block-title">Proyecto integrador</p>' + md(p.enunciado_md) +
      (p.entregable_md ? '<p class="gc-label">Entregable</p>' + md(p.entregable_md) : "") +
      '<p class="gc-label">Requisitos mínimos</p><div class="gc-md"><ul>' + (p.requisitos || []).map(function (r) { return "<li>" + enLinea(r) + "</li>"; }).join("") + "</ul></div>" +
      '<p class="gc-label">Opciones de datos</p><div class="gc-md"><table><thead><tr><th>Datos</th><th>Licencia</th><th>Estado</th><th></th></tr></thead><tbody>' + datos + "</tbody></table></div>" +
      '<p class="gc-label">Rúbrica</p><div class="gc-md"><table><thead><tr><th>Criterio</th><th>Peso</th><th>Excelente</th><th>Suficiente</th><th>Insuficiente</th></tr></thead><tbody>' + rubrica + "</tbody></table></div>" +
      (p.evaluacion_md ? md(p.evaluacion_md) : "");
  }

  function vistaUnidad(meta, curso, uid) {
    var pos = -1;
    curso.unidades.forEach(function (u, k) { if (u.id === uid) pos = k; });
    if (pos < 0) { vistaPortada(meta, curso); return; }
    var u = curso.unidades[pos];
    var base = "#cursos/" + curso.curso + "/";

    var indice = curso.unidades.map(function (x) {
      return '<a href="' + esc(base + x.id) + '"' + (x.id === uid ? ' aria-current="page"' : "") + "><span>" + esc(x.id) + "</span><span>" + esc(x.titulo) + "</span></a>";
    }).join("");
    var selector = '<select class="gc-unit-select" aria-label="Elegir unidad">' + curso.unidades.map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === uid ? " selected" : "") + ">" + esc(x.id + " · " + x.titulo) + "</option>";
    }).join("") + "</select>";

    var refs = (u.teoria.para_profundizar || []).map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.titulo) + "</a>" +
        (r.fecha_consulta ? ' <span class="gc-tag">(consulta: ' + esc(r.fecha_consulta) + ")</span>" : "") + "</li>";
    }).join("");
    var cuaderno = meta.cuadernos ? '<p><a href="' + esc(BASE + "notebooks/" + u.id + ".ipynb") + '" download>Descargar el cuaderno de esta unidad (.ipynb)</a>' +
      ' <span class="gc-tag">— trae los enunciados y un comprobador automático. En Colab: Archivo → Subir cuaderno</span></p>' : "";

    var contenido = "";
    if (u.id === "u00" && curso.diagnostico_u00) contenido += bloqueDiagnostico(curso.diagnostico_u00);
    if (u.id === "u13" && curso.proyecto_u13) contenido += bloqueProyecto(curso.proyecto_u13);
    if ((u.ejercicios || []).length) {
      contenido += '<p class="gc-block-title">' + (u.id === "u13" ? "Solución de referencia" : "Ejercicios") + "</p>" +
        u.ejercicios.map(tarjetaEjercicio).join("");
    }

    var ant = pos > 0 ? curso.unidades[pos - 1] : null;
    var sig = pos < curso.unidades.length - 1 ? curso.unidades[pos + 1] : null;
    var pager = '<nav class="gc-pager" aria-label="Unidades">' +
      (ant ? '<a class="btn btn--sm" href="' + esc(base + ant.id) + '">‹ ' + esc(ant.id) + "</a>" : "<span></span>") +
      (sig ? '<a class="btn btn--sm" href="' + esc(base + sig.id) + '">' + esc(sig.id) + " ›</a>" : "<span></span>") + "</nav>";

    root.innerHTML = titulo("Cursos") + migas(curso, u) +
      '<div class="gc-layout"><nav class="gc-units" aria-label="Unidades del curso">' + indice + "</nav>" +
      '<div class="gc-unit">' + selector + "<h3>" + esc(u.id.toUpperCase() + ". " + u.titulo) + "</h3>" + cuaderno +
      '<p class="gc-block-title">Teoría</p>' + md(u.teoria.texto_md) +
      (refs ? '<p class="gc-label">Para profundizar</p><div class="gc-md"><ul>' + refs + "</ul></div>" : "") +
      contenido + pager + "</div></div>";
  }

  /* ---------- enrutamiento ---------- */

  function leerRuta() {
    var m = (window.location.hash || "").match(/^#cursos(?:\/([\w-]+))?(?:\/([\w-]+))?/);
    if (!m) return null;
    return { curso: m[1] || null, unidad: m[2] || null };
  }

  function llevarA(destino) {
    var y = destino.getBoundingClientRect().top + window.pageYOffset - (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 64) - 4;
    window.scrollTo({ top: y, behavior: reducirMovimiento ? "auto" : "smooth" });
  }

  function mostrar(desplazar) {
    var ruta = leerRuta();
    var clave = ruta ? (ruta.curso || "") + "/" + (ruta.unidad || "") : "/";
    if (!ruta && rutaActual !== null) return;
    if (clave === rutaActual) return;
    var cursoAnterior = rutaActual ? rutaActual.split("/")[0] : null;
    rutaActual = clave;

    cargarScript(BASE + "data/index.js").then(function () {
      if (!ruta || !ruta.curso) {
        vistaCatalogo();
        if (ruta && desplazar) llevarA(section);
        return;
      }
      var meta = (window.GAIA_CURSOS_INDEX.cursos || []).filter(function (c) { return c.id === ruta.curso && c.estado === "disponible"; })[0];
      if (!meta) { vistaCatalogo(); return; }
      if (!(window.GAIA_CURSOS_DATA && window.GAIA_CURSOS_DATA[meta.id])) {
        root.innerHTML = titulo("Cursos") + '<p class="gc-loading">cargando curso…</p>';
      }
      return cargarScript(BASE + meta.datos).then(function () {
        var curso = window.GAIA_CURSOS_DATA[meta.id];
        if (ruta.unidad) vistaUnidad(meta, curso, ruta.unidad);
        else vistaPortada(meta, curso);
        if (desplazar) llevarA(ruta.unidad && cursoAnterior === ruta.curso ? root.querySelector(".gc-unit") || section : section);
      });
    }).catch(function (err) {
      root.innerHTML = titulo("Cursos") + '<p class="gc-error">No se pudo cargar el curso (' + esc(err.message) + ").</p>";
    });
  }

  /* ---------- eventos (delegados) ---------- */

  root.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-copy]");
    if (!b) return;
    var code = b.parentNode.querySelector("code");
    if (code) copiar(code.textContent, b);
  });

  root.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.matches("[data-done]")) guardado("gaia-cursos:" + t.getAttribute("data-done"), t.checked);
    if (t.matches(".gc-unit-select")) {
      var r = leerRuta();
      if (r && r.curso) window.location.hash = "cursos/" + r.curso + "/" + t.value;
    }
  });

  window.addEventListener("hashchange", function () { mostrar(true); });
  mostrar(!!leerRuta());
})();
