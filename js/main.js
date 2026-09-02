(function () {
  "use strict";

  var ANUNCIOS = [
    {
      tag: "URGENTE",
      cat: "urgente",
      date: "lun 31 ago",
      text: "Junta general reprogramada para el jueves a las 14:00 en el 4009"
    },
    {
      tag: "EVENTO",
      cat: "evento",
      date: "mar 01 sep",
      text: "Visita de una ingeniera de IA de Rappi el próximo martes — trae preguntas",
      img: "assets/gaia-logo.png",
      imgAlt: "Logo circular de GAIA: un árbol con ramas tipo circuito"
    },
    {
      tag: "PROYECTO",
      cat: "proyecto",
      date: "mar 01 sep",
      text: "Se abrieron 2 lugares en el equipo del clasificador de reciclaje",
      img: "assets/placeholder-reciclaje.svg",
      imgAlt: "Ilustración de una cámara con flechas de reciclaje"
    },
    {
      tag: "EVENTO",
      cat: "evento",
      date: "jue 03 sep",
      text: "Inscripciones abiertas para el hackatón regional de IA — cierre el 20 de sep"
    }
  ];

  var DELAY = 6000;

  var consoleEl = document.querySelector("[data-console]");
  var bodyEl = document.getElementById("consoleBody");
  var textEl = document.getElementById("consoleText");
  var mediaEl = document.getElementById("consoleMedia");
  var imgEl = document.getElementById("avisoImg");
  var indexEl = document.getElementById("consoleIndex");
  var barsEl = document.getElementById("consoleBars");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");

  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var state = {
    idx: 0,
    timer: null,
    reduced: motionQuery.matches,
    paused: false
  };

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function render() {
    var a = ANUNCIOS[state.idx];
    var cat = a.cat ? " tag--" + esc(a.cat) : "";

    textEl.innerHTML =
      '<p class="aviso-meta">' +
      '<span class="aviso-tag' + cat + '">' + esc(a.tag) + "</span>" +
      '<span class="aviso-date">' + esc(a.date) + "</span>" +
      "</p>" +
      '<p class="aviso-message">' + esc(a.text) + "</p>";

    if (a.img) {
      imgEl.src = a.img;
      imgEl.alt = a.imgAlt || "";
      mediaEl.hidden = false;
      bodyEl.classList.remove("no-media");
    } else {
      mediaEl.hidden = true;
      bodyEl.classList.add("no-media");
      imgEl.removeAttribute("src");
      imgEl.removeAttribute("alt");
    }

    indexEl.textContent = pad(state.idx + 1) + " / " + pad(ANUNCIOS.length);

    for (var i = 0; i < barsEl.children.length; i++) {
      var bar = barsEl.children[i];
      if (i === state.idx) {
        bar.setAttribute("aria-current", "true");
      } else {
        bar.removeAttribute("aria-current");
      }
    }
  }

  function goTo(n) {
    var len = ANUNCIOS.length;
    state.idx = ((n % len) + len) % len;
    render();
  }

  function stop() {
    if (state.timer) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  }

  function start() {
    stop();
    if (state.reduced || state.paused) {
      return;
    }
    state.timer = window.setInterval(function () {
      goTo(state.idx + 1);
    }, DELAY);
  }

  function buildBars() {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < ANUNCIOS.length; i++) {
      (function (n) {
        var bar = document.createElement("button");
        bar.type = "button";
        bar.className = "bar";
        bar.setAttribute("aria-label", "Ir al aviso " + (n + 1) + " de " + ANUNCIOS.length);
        bar.addEventListener("click", function () {
          goTo(n);
        });
        frag.appendChild(bar);
      })(i);
    }
    barsEl.appendChild(frag);
  }

  if (!consoleEl || !bodyEl || !textEl || !mediaEl || !imgEl || !indexEl || !barsEl || !prevBtn || !nextBtn) {
    return;
  }

  buildBars();
  render();

  prevBtn.addEventListener("click", function () {
    goTo(state.idx - 1);
  });

  nextBtn.addEventListener("click", function () {
    goTo(state.idx + 1);
  });

  consoleEl.addEventListener("mouseenter", function () {
    state.paused = true;
    stop();
  });

  consoleEl.addEventListener("mouseleave", function () {
    state.paused = false;
    start();
  });

  consoleEl.addEventListener("focusin", function () {
    state.paused = true;
    stop();
  });

  consoleEl.addEventListener("focusout", function () {
    state.paused = false;
    start();
  });

  motionQuery.addEventListener("change", function (e) {
    state.reduced = e.matches;
    if (state.reduced) {
      stop();
    } else if (!state.paused) {
      start();
    }
  });

  start();
})();