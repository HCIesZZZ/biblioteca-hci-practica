/* Conecta Empleo — Lógica interactiva para las 3 pantallas
 * Sin dependencias externas ni compilación. Compatible con GitHub Pages y apertura local.
 */

(function () {
  "use strict";

  /* ==============================
   * UTILIDADES COMPARTIDAS
   * ============================== */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showFeedback(message, type) {
    var bar = document.getElementById("feedback-bar");
    if (!bar) return;
    bar.className = "feedback-bar";
    if (type === "success") bar.classList.add("is-success");
    if (type === "warning") bar.classList.add("is-warning");
    bar.textContent = message;
  }

  function readStorage(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Ignorar si localStorage no está disponible */
    }
  }

  function todayFormatted() {
    var d = new Date();
    var day = String(d.getDate()).padStart(2, "0");
    var month = String(d.getMonth() + 1).padStart(2, "0");
    var year = d.getFullYear();
    return day + "/" + month + "/" + year;
  }

  /* ==============================
   * PANTALLA 1: BUSCAR PRÁCTICAS
   * ============================== */
  function initPracticas() {
    var practicasData = [
      {
        id: "p1",
        cargo: "Practicante de Diseño UX/UI",
        empresa: "NubeAndina Digital",
        area: "Diseño",
        modalidad: "Híbrido",
        modalidadDetalle: "Híbrido (2 días en oficina en Miraflores, 3 días remotos)",
        ubicacion: "Lima",
        fechaLimite: "28/12/2026",
        duracion: "6 meses",
        descripcion: "Apoyarás en pruebas de usabilidad, wireframes en Figma y documentación de componentes accesibles.",
        requisitos: [
          "Estudiante de 7.º ciclo en adelante de Diseño, Ingeniería o Comunicaciones.",
          "Manejo intermedio de Figma y nociones de accesibilidad web.",
          "Disponibilidad de 30 horas semanales."
        ]
      },
      {
        id: "p2",
        cargo: "Practicante de Desarrollo Frontend",
        empresa: "KipuTech Solutions",
        area: "Tecnología",
        modalidad: "Remoto",
        modalidadDetalle: "Remoto (100% trabajo a distancia con reuniones sincronizadas)",
        ubicacion: "Remoto — Perú",
        fechaLimite: "30/12/2026",
        duracion: "6 meses",
        descripcion: "Implementarás vistas responsivas en HTML, CSS y JavaScript junto al equipo de producto.",
        requisitos: [
          "Estudiante de Ingeniería de Sistemas, Software o afines.",
          "Conocimiento sólido de HTML semántico, CSS y JavaScript.",
          "Uso básico de Git y GitHub."
        ]
      },
      {
        id: "p3",
        cargo: "Practicante de Analítica de Datos",
        empresa: "Banco Pacífico Sur",
        area: "Datos",
        modalidad: "Híbrido",
        modalidadDetalle: "Híbrido (3 días en sede San Isidro, 2 días remotos)",
        ubicacion: "Lima",
        fechaLimite: "22/12/2026",
        duracion: "12 meses",
        descripcion: "Construirás reportes de seguimiento comercial y limpieza de bases de datos para el área de riesgos.",
        requisitos: [
          "Estudiante de Estadística, Economía, Ingeniería Industrial o Ciencia de Datos.",
          "Dominio de Excel avanzado y consultas básicas en SQL.",
          "Interés en visualización de datos (Power BI o Tableau)."
        ]
      },
      {
        id: "p4",
        cargo: "Practicante de Marketing Digital",
        empresa: "VerdeVivo Retail",
        area: "Marketing",
        modalidad: "Presencial",
        modalidadDetalle: "Presencial (lunes a viernes en oficina central)",
        ubicacion: "Arequipa",
        fechaLimite: "20/12/2026",
        duracion: "6 meses",
        descripcion: "Darás soporte a campañas de contenido, métricas de redes y calendario editorial de e-commerce.",
        requisitos: [
          "Estudiante de Marketing, Administración o Comunicaciones.",
          "Redacción clara y lectura básica de métricas digitales.",
          "Disponibilidad presencial en Arequipa."
        ]
      },
      {
        id: "p5",
        cargo: "Practicante de QA y Pruebas Web",
        empresa: "RedSalud Conecta",
        area: "Tecnología",
        modalidad: "Presencial",
        modalidadDetalle: "Presencial (horario flexible de mañana o tarde)",
        ubicacion: "Lima",
        fechaLimite: "26/12/2026",
        duracion: "6 meses",
        descripcion: "Ejecutarás casos de prueba funcionales, reporte de incidencias y validación de formularios.",
        requisitos: [
          "Estudiante de Ingeniería de Software, Computación o carreras técnicas afines.",
          "Atención al detalle para documentar pasos de reproducción de errores.",
          "Nociones básicas de HTML y herramientas del navegador."
        ]
      },
      {
        id: "p6",
        cargo: "Practicante de Investigación de Usuarios",
        empresa: "Estudio Pulso",
        area: "Diseño",
        modalidad: "Remoto",
        modalidadDetalle: "Remoto (entrevistas virtuales y síntesis colaborativa)",
        ubicacion: "Remoto — Perú",
        fechaLimite: "29/12/2026",
        duracion: "6 meses",
        descripcion: "Apoyarás en guías de entrevista, toma de notas y mapas de hallazgos para productos educativos.",
        requisitos: [
          "Estudiante de Psicología, Diseño, Sociología o Ingeniería HCI.",
          "Capacidad de síntesis y empatía en entrevistas.",
          "Disponibilidad de 24 a 30 horas semanales."
        ]
      }
    ];

    var state = {
      query: "",
      area: "todas",
      modalidad: "todas",
      selectedId: null,
      savedIds: readStorage("ce_saved_practicas", []),
      appliedIds: readStorage("ce_applied_practicas", []),
      aiOpen: false,
      aiEditing: false,
      aiPrefs: {
        area: "todas",
        modalidad: "todas",
        prioridad: "fecha"
      }
    };

    var searchInput = document.getElementById("search-practicas");
    var areaSelect = document.getElementById("filter-area");
    var modalidadSelect = document.getElementById("filter-modalidad");
    var activeFiltersEl = document.getElementById("active-filters-practicas");
    var clearBtn = document.getElementById("btn-clear-practicas");
    var listEl = document.getElementById("practicas-list");
    var countEl = document.getElementById("practicas-count");
    var detailPanel = document.getElementById("practica-detail-panel");
    var detailContent = document.getElementById("practica-detail-content");
    var aiBtn = document.getElementById("btn-ai-practica");
    var aiOutput = document.getElementById("ai-practica-output");

    function getFiltered() {
      var q = state.query.trim().toLowerCase();
      return practicasData.filter(function (item) {
        var matchQuery =
          !q ||
          item.cargo.toLowerCase().indexOf(q) !== -1 ||
          item.empresa.toLowerCase().indexOf(q) !== -1;
        var matchArea = state.area === "todas" || item.area === state.area;
        var matchMod = state.modalidad === "todas" || item.modalidad === state.modalidad;
        return matchQuery && matchArea && matchMod;
      });
    }

    function renderActiveFilters() {
      var chips = [];
      if (state.query.trim()) chips.push("Búsqueda: «" + state.query.trim() + "»");
      if (state.area !== "todas") chips.push("Área: " + state.area);
      if (state.modalidad !== "todas") chips.push("Modalidad: " + state.modalidad);

      if (chips.length === 0) {
        activeFiltersEl.innerHTML = "<span>Filtros activos: Ninguno</span>";
      } else {
        activeFiltersEl.innerHTML =
          "<span>Filtros activos:</span>" +
          chips
            .map(function (c) {
              return '<span class="chip">' + escapeHtml(c) + "</span>";
            })
            .join("");
      }
    }

    function clearDetailPanel(emptyMsg) {
      state.selectedId = null;
      detailContent.className = "detail-empty";
      detailContent.textContent =
        emptyMsg ||
        "Selecciona «Ver requisitos» en una tarjeta para consultar los detalles de la práctica.";
    }

    function renderDetail(item) {
      if (!item) {
        clearDetailPanel();
        return;
      }
      var isSaved = state.savedIds.indexOf(item.id) !== -1;
      var isApplied = state.appliedIds.indexOf(item.id) !== -1;

      detailContent.className = "";
      detailContent.innerHTML =
        '<div class="card-top">' +
        "<div>" +
        '<h3 style="margin:0; font-size:1.15rem;">' +
        escapeHtml(item.cargo) +
        "</h3>" +
        '<p class="card-subtitle">' +
        escapeHtml(item.empresa) +
        " · " +
        escapeHtml(item.ubicacion) +
        "</p>" +
        "</div>" +
        '<button type="button" id="btn-close-detail" class="btn btn-ghost btn-sm">Cerrar detalle</button>' +
        "</div>" +
        '<div class="card-meta">' +
        '<span class="meta-pill">Área: ' +
        escapeHtml(item.area) +
        "</span>" +
        '<span class="meta-pill">' +
        escapeHtml(item.modalidadDetalle) +
        "</span>" +
        '<span class="meta-pill">Duración: ' +
        escapeHtml(item.duracion) +
        "</span>" +
        '<span class="meta-pill">Fecha límite: ' +
        escapeHtml(item.fechaLimite) +
        "</span>" +
        (isSaved ? '<span class="badge badge-saved">Guardada</span>' : "") +
        "</div>" +
        "<p>" +
        escapeHtml(item.descripcion) +
        "</p>" +
        '<div class="detail-section">' +
        "<h3>Requisitos obligatorios</h3>" +
        '<ul class="detail-list">' +
        item.requisitos
          .map(function (req) {
            return "<li>" + escapeHtml(req) + "</li>";
          })
          .join("") +
        "</ul>" +
        "</div>" +
        '<div class="card-actions" style="margin-top:1rem;">' +
        '<button type="button" id="btn-detail-save" class="btn ' +
        (isSaved ? "btn-saved" : "btn-secondary") +
        '" aria-pressed="' +
        (isSaved ? "true" : "false") +
        '">' +
        (isSaved ? "Guardada (Quitar)" : "Guardar vacante") +
        "</button>" +
        "</div>" +
        '<div class="apply-box">' +
        (isApplied
          ? '<p style="margin:0; font-weight:700; color:var(--success-text);">Postulación enviada (ejemplo). Puedes hacer seguimiento en «Mis postulaciones».</p>'
          : '<label class="checkbox-row"><input type="checkbox" id="chk-confirm-req" /><span>Confirmo que revisé los requisitos obligatorios antes de postular.</span></label>' +
            '<button type="button" id="btn-apply-practica" class="btn btn-primary" disabled>Postular a esta práctica</button>') +
        "</div>";

      var closeBtn = document.getElementById("btn-close-detail");
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          var prevId = state.selectedId;
          clearDetailPanel();
          renderList();
          showFeedback("Detalle cerrado.", "info");
          var prevCardBtn = document.querySelector('[data-action="view"][data-id="' + prevId + '"]');
          if (prevCardBtn) prevCardBtn.focus();
        });
      }

      var saveBtn = document.getElementById("btn-detail-save");
      if (saveBtn) {
        saveBtn.addEventListener("click", function () {
          toggleSave(item.id, "btn-detail-save");
        });
      }

      var chkReq = document.getElementById("chk-confirm-req");
      var applyBtn = document.getElementById("btn-apply-practica");
      if (chkReq && applyBtn) {
        chkReq.addEventListener("change", function () {
          applyBtn.disabled = !chkReq.checked;
        });
        applyBtn.addEventListener("click", function () {
          if (state.appliedIds.indexOf(item.id) === -1) {
            state.appliedIds.push(item.id);
            writeStorage("ce_applied_practicas", state.appliedIds);
          }
          renderDetail(item);
          showFeedback("Postulación de ejemplo registrada para «" + item.cargo + "».", "success");
        });
      }
    }

    function toggleSave(id, refocusSelector) {
      var idx = state.savedIds.indexOf(id);
      var item = practicasData.find(function (p) {
        return p.id === id;
      });
      if (!item) return;

      if (idx === -1) {
        state.savedIds.push(id);
        showFeedback("Vacante guardada: «" + item.cargo + "» en " + item.empresa + ".", "success");
      } else {
        state.savedIds.splice(idx, 1);
        showFeedback("Vacante quitada de guardadas: «" + item.cargo + "».", "info");
      }
      writeStorage("ce_saved_practicas", state.savedIds);
      renderList();
      if (state.selectedId === id) {
        renderDetail(item);
      }
      if (refocusSelector) {
        var el =
          refocusSelector.charAt(0) === "#" || refocusSelector.charAt(0) === "["
            ? document.querySelector(refocusSelector)
            : document.getElementById(refocusSelector);
        if (el) el.focus();
      }
    }

    function renderList() {
      var filtered = getFiltered();
      countEl.textContent = filtered.length + (filtered.length === 1 ? " vacante" : " vacantes");
      renderActiveFilters();

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="empty-state">' +
          "<p>No hay vacantes con esos filtros</p>" +
          '<button type="button" id="btn-empty-reset" class="btn btn-secondary btn-sm">Restablecer filtros</button>' +
          "</div>";
        clearDetailPanel("No hay vacantes seleccionadas porque no se encontraron resultados.");
        var resetBtn = document.getElementById("btn-empty-reset");
        if (resetBtn) {
          resetBtn.addEventListener("click", resetFilters);
        }
        return;
      }

      // Si la vacante seleccionada ya no está en los resultados filtrados, limpiar detalle
      if (
        state.selectedId &&
        !filtered.some(function (p) {
          return p.id === state.selectedId;
        })
      ) {
        clearDetailPanel();
      }

      listEl.innerHTML = filtered
        .map(function (item) {
          var isSaved = state.savedIds.indexOf(item.id) !== -1;
          var isSelected = state.selectedId === item.id;
          return (
            '<article class="card' +
            (isSelected ? " is-selected" : "") +
            '">' +
            '<div class="card-top">' +
            "<div>" +
            '<h3 class="card-title">' +
            escapeHtml(item.cargo) +
            "</h3>" +
            '<p class="card-subtitle">' +
            escapeHtml(item.empresa) +
            "</p>" +
            "</div>" +
            (isSaved ? '<span class="badge badge-saved">Guardada</span>' : "") +
            "</div>" +
            '<div class="card-meta">' +
            '<span class="meta-pill">' +
            escapeHtml(item.area) +
            "</span>" +
            '<span class="meta-pill">' +
            escapeHtml(item.modalidad) +
            "</span>" +
            '<span class="meta-pill">Cierre: ' +
            escapeHtml(item.fechaLimite) +
            "</span>" +
            "</div>" +
            '<div class="card-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="view" data-id="' +
            item.id +
            '">Ver requisitos</button>' +
            '<button type="button" class="btn btn-sm ' +
            (isSaved ? "btn-saved" : "btn-secondary") +
            '" data-action="save" data-id="' +
            item.id +
            '" aria-pressed="' +
            (isSaved ? "true" : "false") +
            '">' +
            (isSaved ? "Guardada · Quitar" : "Guardar vacante") +
            "</button>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    function resetFilters() {
      state.query = "";
      state.area = "todas";
      state.modalidad = "todas";
      searchInput.value = "";
      areaSelect.value = "todas";
      modalidadSelect.value = "todas";
      renderList();
      showFeedback("Filtros restablecidos.", "info");
      searchInput.focus();
    }

    /* Simulación de IA: Sugerir práctica */
    function renderAiPractica() {
      if (!state.aiOpen) {
        aiOutput.hidden = true;
        aiOutput.innerHTML = "";
        return;
      }
      aiOutput.hidden = false;

      var effectiveArea = state.aiPrefs.area !== "todas" ? state.aiPrefs.area : state.area;
      var effectiveMod = state.aiPrefs.modalidad !== "todas" ? state.aiPrefs.modalidad : state.modalidad;
      var q = state.query.trim().toLowerCase();

      var candidates = practicasData.filter(function (item) {
        var matchQ =
          !q ||
          item.cargo.toLowerCase().indexOf(q) !== -1 ||
          item.empresa.toLowerCase().indexOf(q) !== -1;
        var matchA = effectiveArea === "todas" || item.area === effectiveArea;
        var matchM = effectiveMod === "todas" || item.modalidad === effectiveMod;
        return matchQ && matchA && matchM;
      });

      var html = "";

      if (candidates.length === 0) {
        html +=
          "<h3>Sin coincidencia directa para sugerir</h3>" +
          '<p class="ai-reason">No hay vacantes que cumplan simultáneamente con tus filtros y preferencias actuales (' +
          escapeHtml(
            [
              q ? "búsqueda «" + state.query.trim() + "»" : null,
              effectiveArea !== "todas" ? "área " + effectiveArea : null,
              effectiveMod !== "todas" ? "modalidad " + effectiveMod : null
            ]
              .filter(Boolean)
              .join(", ") || "filtros activos"
          ) +
          "). Edita tus preferencias o limpia un filtro para recalcular.</p>";
      } else {
        // Ordenar según prioridad elegida por el usuario
        var sorted = candidates.slice().sort(function (a, b) {
          if (state.aiPrefs.prioridad === "duracion") {
            return parseInt(a.duracion, 10) - parseInt(b.duracion, 10);
          }
          // Por defecto, fecha límite más próxima
          var da = a.fechaLimite.split("/").reverse().join("-");
          var db = b.fechaLimite.split("/").reverse().join("-");
          return da.localeCompare(db);
        });

        var pick = sorted[0];
        var reasons = [];
        if (effectiveArea !== "todas") reasons.push("coincide con el área «" + pick.area + "»");
        if (effectiveMod !== "todas") reasons.push("ofrece modalidad «" + pick.modalidad + "»");
        if (q) reasons.push("responde a tu búsqueda «" + state.query.trim() + "»");
        if (reasons.length === 0) {
          reasons.push("está disponible en el catálogo actual (" + pick.area + ", " + pick.modalidad + ")");
        }
        reasons.push(
          state.aiPrefs.prioridad === "duracion"
            ? "tiene la duración más corta disponible (" + pick.duracion + ")"
            : "tiene una de las fechas límite más próximas (" + pick.fechaLimite + ")"
        );

        html +=
          '<div class="card-top">' +
          "<div>" +
          "<h3>Sugerencia: " +
          escapeHtml(pick.cargo) +
          " — " +
          escapeHtml(pick.empresa) +
          "</h3>" +
          '<p class="ai-reason"><strong>Por qué encaja:</strong> ' +
          escapeHtml(reasons.join("; ")) +
          ".</p>" +
          "</div>" +
          '<span class="badge badge-info">Simulación de IA</span>' +
          "</div>" +
          '<div class="card-actions">' +
          '<button type="button" id="btn-ai-open-pick" class="btn btn-primary btn-sm" data-id="' +
          pick.id +
          '">Ver requisitos de esta sugerencia</button>' +
          '<button type="button" id="btn-ai-toggle-edit" class="btn btn-secondary btn-sm">' +
          (state.aiEditing ? "Ocultar preferencias" : "Editar preferencias") +
          "</button>" +
          '<button type="button" id="btn-ai-dismiss" class="btn btn-ghost btn-sm">Descartar</button>' +
          "</div>";
      }

      if (candidates.length === 0) {
        html +=
          '<div class="card-actions">' +
          '<button type="button" id="btn-ai-toggle-edit" class="btn btn-secondary btn-sm">' +
          (state.aiEditing ? "Ocultar preferencias" : "Editar preferencias") +
          "</button>" +
          '<button type="button" id="btn-ai-dismiss" class="btn btn-ghost btn-sm">Descartar</button>' +
          "</div>";
      }

      if (state.aiEditing) {
        html +=
          '<form id="ai-prefs-form" class="ai-editor">' +
          '<div class="filters-grid">' +
          '<div class="field">' +
          '<label for="ai-pref-area">Preferencia de área</label>' +
          '<select id="ai-pref-area">' +
          '<option value="todas"' + (state.aiPrefs.area === "todas" ? " selected" : "") + ">Usar filtro actual</option>" +
          '<option value="Tecnología"' + (state.aiPrefs.area === "Tecnología" ? " selected" : "") + ">Tecnología</option>" +
          '<option value="Diseño"' + (state.aiPrefs.area === "Diseño" ? " selected" : "") + ">Diseño</option>" +
          '<option value="Datos"' + (state.aiPrefs.area === "Datos" ? " selected" : "") + ">Datos</option>" +
          '<option value="Marketing"' + (state.aiPrefs.area === "Marketing" ? " selected" : "") + ">Marketing</option>" +
          "</select>" +
          "</div>" +
          '<div class="field">' +
          '<label for="ai-pref-mod">Preferencia de modalidad</label>' +
          '<select id="ai-pref-mod">' +
          '<option value="todas"' + (state.aiPrefs.modalidad === "todas" ? " selected" : "") + ">Usar filtro actual</option>" +
          '<option value="Remoto"' + (state.aiPrefs.modalidad === "Remoto" ? " selected" : "") + ">Remoto</option>" +
          '<option value="Híbrido"' + (state.aiPrefs.modalidad === "Híbrido" ? " selected" : "") + ">Híbrido</option>" +
          '<option value="Presencial"' + (state.aiPrefs.modalidad === "Presencial" ? " selected" : "") + ">Presencial</option>" +
          "</select>" +
          "</div>" +
          '<div class="field">' +
          '<label for="ai-pref-prio">Priorizar por</label>' +
          '<select id="ai-pref-prio">' +
          '<option value="fecha"' + (state.aiPrefs.prioridad === "fecha" ? " selected" : "") + ">Fecha límite más próxima</option>" +
          '<option value="duracion"' + (state.aiPrefs.prioridad === "duracion" ? " selected" : "") + ">Menor duración</option>' +
          "</select>" +
          "</div>" +
          "</div>" +
          '<div class="card-actions" style="margin-top:0.85rem;">' +
          '<button type="submit" class="btn btn-primary btn-sm">Aplicar y recalcular</button>' +
          "</div>" +
          "</form>";
      }

      aiOutput.innerHTML = html;

      var openPickBtn = document.getElementById("btn-ai-open-pick");
      if (openPickBtn) {
        openPickBtn.addEventListener("click", function () {
          var id = openPickBtn.getAttribute("data-id");
          var chosen = practicasData.find(function (p) {
            return p.id === id;
          });
          if (chosen) {
            state.selectedId = chosen.id;
            renderList();
            renderDetail(chosen);
            detailPanel.focus();
            showFeedback("Mostrando requisitos de la práctica sugerida: «" + chosen.cargo + "».", "info");
          }
        });
      }

      var toggleEditBtn = document.getElementById("btn-ai-toggle-edit");
      if (toggleEditBtn) {
        toggleEditBtn.addEventListener("click", function () {
          state.aiEditing = !state.aiEditing;
          renderAiPractica();
        });
      }

      var dismissBtn = document.getElementById("btn-ai-dismiss");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", function () {
          state.aiOpen = false;
          state.aiEditing = false;
          renderAiPractica();
          showFeedback("Sugerencia de IA descartada.", "info");
          aiBtn.focus();
        });
      }

      var prefsForm = document.getElementById("ai-prefs-form");
      if (prefsForm) {
        prefsForm.addEventListener("submit", function (e) {
          e.preventDefault();
          state.aiPrefs.area = document.getElementById("ai-pref-area").value;
          state.aiPrefs.modalidad = document.getElementById("ai-pref-mod").value;
          state.aiPrefs.prioridad = document.getElementById("ai-pref-prio").value;
          state.aiEditing = false;
          renderAiPractica();
          showFeedback("Preferencias actualizadas y sugerencia recalculada.", "success");
        });
      }
    }

    searchInput.addEventListener("input", function () {
      state.query = searchInput.value;
      renderList();
      if (state.aiOpen) renderAiPractica();
    });

    areaSelect.addEventListener("change", function () {
      state.area = areaSelect.value;
      renderList();
      if (state.aiOpen) renderAiPractica();
    });

    modalidadSelect.addEventListener("change", function () {
      state.modalidad = modalidadSelect.value;
      renderList();
      if (state.aiOpen) renderAiPractica();
    });

    clearBtn.addEventListener("click", resetFilters);

    listEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      var id = btn.getAttribute("data-id");
      if (action === "view") {
        var item = practicasData.find(function (p) {
          return p.id === id;
        });
        if (item) {
          state.selectedId = id;
          renderList();
          renderDetail(item);
          detailPanel.focus();
          showFeedback("Consultando requisitos de «" + item.cargo + "».", "info");
        }
      } else if (action === "save") {
        toggleSave(id, '[data-action="save"][data-id="' + id + '"]');
      }
    });

    aiBtn.addEventListener("click", function () {
      state.aiOpen = true;
      renderAiPractica();
      showFeedback("Simulación de IA: sugerencia generada con tus filtros actuales.", "info");
    });

    renderList();
  }

  /* ==============================
   * PANTALLA 2: MIS POSTULACIONES
   * ============================== */
  function initPostulaciones() {
    var defaultPostulaciones = [
      {
        id: "app1",
        empresa: "Soluciones Andinas",
        cargo: "Analista Junior de Sistemas",
        estado: "Entrevista agendada",
        fechaPostulacion: "01/12/2026",
        historial: [
          { fecha: "01/12/2026", etapa: "Postulación enviada", detalle: "CV y portafolio recibidos correctamente." },
          { fecha: "04/12/2026", etapa: "En revisión", detalle: "Selección revisó tu perfil técnico." },
          { fecha: "07/12/2026", etapa: "Entrevista agendada", detalle: "Entrevista virtual programada para el 11/12/2026 a las 10:00 a. m." }
        ]
      },
      {
        id: "app2",
        empresa: "FinTech Sur",
        cargo: "Desarrollador Web Junior",
        estado: "Prueba técnica",
        fechaPostulacion: "29/11/2026",
        historial: [
          { fecha: "29/11/2026", etapa: "Postulación enviada", detalle: "Registro completado en la plataforma." },
          { fecha: "03/12/2026", etapa: "En revisión", detalle: "Validación de experiencia académica y proyectos." },
          { fecha: "06/12/2026", etapa: "Prueba técnica", detalle: "Reto frontend asignado con entrega hasta el 12/12/2026." }
        ]
      },
      {
        id: "app3",
        empresa: "Grupo Horizonte",
        cargo: "Asistente de Investigación UX",
        estado: "En revisión",
        fechaPostulacion: "03/12/2026",
        historial: [
          { fecha: "03/12/2026", etapa: "Postulación enviada", detalle: "Solicitud registrada con portafolio PDF." },
          { fecha: "05/12/2026", etapa: "En revisión", detalle: "El equipo de diseño está evaluando candidaturas." }
        ]
      },
      {
        id: "app4",
        empresa: "Logística del Norte",
        cargo: "Analista de Operaciones Junior",
        estado: "Retirada",
        fechaPostulacion: "24/11/2026",
        historial: [
          { fecha: "24/11/2026", etapa: "Postulación enviada", detalle: "Solicitud registrada." },
          { fecha: "28/11/2026", etapa: "Retirada", detalle: "Postulación retirada por el usuario." }
        ]
      }
    ];

    var state = {
      items: readStorage("ce_postulaciones_v1", defaultPostulaciones),
      query: "",
      estado: "todos",
      openHistoryIds: {},
      openAiIds: {},
      savedReminders: readStorage("ce_reminders_v1", {}),
      pendingWithdrawId: null,
      lastTriggerEl: null
    };

    var searchInput = document.getElementById("search-empresa");
    var estadoSelect = document.getElementById("filter-estado");
    var activeFiltersEl = document.getElementById("active-filters-postulaciones");
    var clearBtn = document.getElementById("btn-clear-postulaciones");
    var listEl = document.getElementById("postulaciones-list");
    var countEl = document.getElementById("postulaciones-count");

    var modalBackdrop = document.getElementById("withdraw-modal-backdrop");
    var modalDesc = document.getElementById("withdraw-modal-desc");
    var btnCancelWithdraw = document.getElementById("btn-cancel-withdraw");
    var btnConfirmWithdraw = document.getElementById("btn-confirm-withdraw");

    function statusBadgeClass(estado) {
      if (estado === "Entrevista agendada") return "badge-success";
      if (estado === "Prueba técnica") return "badge-warn";
      if (estado === "En revisión") return "badge-info";
      return "badge-retired";
    }

    function aiRecommendationFor(item) {
      if (item.estado === "Entrevista agendada") {
        return {
          accion: "Preparar respuestas y validar conexión 24 horas antes.",
          motivo:
            "Tu postulación en " +
            item.empresa +
            " está en estado «Entrevista agendada». Llegar con ejemplos concretos de proyectos y preguntas sobre el rol aumenta tu claridad en la sesión.",
          recordatorioDefault:
            "Repasar proyectos clave y probar cámara/micrófono para la entrevista en " + item.empresa + "."
        };
      }
      if (item.estado === "Prueba técnica") {
        return {
          accion: "Dividir la prueba técnica en hitos y revisar requisitos de entrega.",
          motivo:
            "Tu postulación en " +
            item.empresa +
            " se encuentra en «Prueba técnica». Priorizar una versión funcional limpia antes de añadir extras evita entregas incompletas.",
          recordatorioDefault:
            "Completar revisión final y enviar repositorio de la prueba técnica de " + item.empresa + "."
        };
      }
      if (item.estado === "En revisión") {
        return {
          accion: "Programar un seguimiento breve si pasan 5 días hábiles sin novedad.",
          motivo:
            "Tu postulación en " +
            item.empresa +
            " figura «En revisión» desde " +
            item.fechaPostulacion +
            ". Un mensaje cordial reafirma interés sin resultar invasivo.",
          recordatorioDefault:
            "Enviar correo breve de seguimiento a selección de " + item.empresa + " por el puesto de " + item.cargo + "."
        };
      }
      return {
        accion: "Mantener el registro como referencia y priorizar procesos activos.",
        motivo:
          "Esta postulación en " +
          item.empresa +
          " está en estado «Retirada», por lo que no requiere seguimiento adicional.",
        recordatorioDefault:
          "Revisar nuevas vacantes similares a " + item.cargo + " en Buscar prácticas."
      };
    }

    function getFiltered() {
      var q = state.query.trim().toLowerCase();
      return state.items.filter(function (item) {
        var matchEmpresa = !q || item.empresa.toLowerCase().indexOf(q) !== -1;
        var matchEstado = state.estado === "todos" || item.estado === state.estado;
        return matchEmpresa && matchEstado;
      });
    }

    function renderActiveFilters() {
      var chips = [];
      if (state.query.trim()) chips.push("Empresa: «" + state.query.trim() + "»");
      if (state.estado !== "todos") chips.push("Estado: " + state.estado);

      if (chips.length === 0) {
        activeFiltersEl.innerHTML = "<span>Filtros activos: Ninguno</span>";
      } else {
        activeFiltersEl.innerHTML =
          "<span>Filtros activos:</span>" +
          chips
            .map(function (c) {
              return '<span class="chip">' + escapeHtml(c) + "</span>";
            })
            .join("");
      }
    }

    function renderList() {
      var filtered = getFiltered();
      countEl.textContent = filtered.length + (filtered.length === 1 ? " postulación" : " postulaciones");
      renderActiveFilters();

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="empty-state">' +
          "<p>No se encontraron postulaciones con esos filtros.</p>" +
          '<button type="button" id="btn-empty-reset-post" class="btn btn-secondary btn-sm">Restablecer filtros</button>' +
          "</div>";
        var resetBtn = document.getElementById("btn-empty-reset-post");
        if (resetBtn) resetBtn.addEventListener("click", resetFilters);
        return;
      }

      listEl.innerHTML = filtered
        .map(function (item) {
          var isRetired = item.estado === "Retirada";
          var isHistoryOpen = !!state.openHistoryIds[item.id];
          var isAiOpen = !!state.openAiIds[item.id];
          var rec = aiRecommendationFor(item);
          var reminderVal =
            state.savedReminders[item.id] !== undefined
              ? state.savedReminders[item.id]
              : rec.recordatorioDefault;

          var historyHtml = "";
          if (isHistoryOpen) {
            historyHtml =
              '<div class="history-drawer" id="history-' +
              item.id +
              '">' +
              '<div class="card-top" style="margin-bottom:0.35rem;">' +
              "<strong>Historial de etapas — " +
              escapeHtml(item.empresa) +
              "</strong>" +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="toggle-history" data-id="' +
              item.id +
              '">Cerrar historial</button>' +
              "</div>" +
              '<ol class="timeline">' +
              item.historial
                .map(function (h) {
                  return (
                    "<li>" +
                    '<span class="timeline-date">' +
                    escapeHtml(h.fecha) +
                    "</span>" +
                    "<strong>" +
                    escapeHtml(h.etapa) +
                    ":</strong> " +
                    escapeHtml(h.detalle) +
                    "</li>"
                  );
                })
                .join("") +
              "</ol>" +
              "</div>";
          }

          var aiHtml = "";
          if (isAiOpen) {
            aiHtml =
              '<div class="ai-inline-box" id="ai-box-' +
              item.id +
              '">' +
              '<div class="card-top">' +
              '<div class="ai-title-wrap">' +
              '<span class="ai-badge">Simulación de IA</span>' +
              "<strong>Siguiente paso sugerido</strong>" +
              "</div>" +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-ai" data-id="' +
              item.id +
              '">Descartar</button>' +
              "</div>" +
              '<p class="ai-reason"><strong>Recomendación:</strong> ' +
              escapeHtml(rec.accion) +
              "<br /><strong>Motivo según el estado actual:</strong> " +
              escapeHtml(rec.motivo) +
              "</p>" +
              '<div class="field">' +
              '<label for="reminder-' +
              item.id +
              '">Recordatorio sugerido (puedes editarlo)</label>' +
              '<textarea id="reminder-' +
              item.id +
              '">' +
              escapeHtml(reminderVal) +
              "</textarea>" +
              "</div>" +
              '<div class="card-actions" style="margin-top:0.7rem;">' +
              '<button type="button" class="btn btn-primary btn-sm" data-action="save-reminder" data-id="' +
              item.id +
              '">Guardar recordatorio</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-action="dismiss-ai" data-id="' +
              item.id +
              '">Descartar sugerencia</button>' +
              "</div>" +
              "</div>";
          }

          return (
            '<article class="card">' +
            '<div class="card-top">' +
            "<div>" +
            '<h3 class="card-title">' +
            escapeHtml(item.empresa) +
            "</h3>" +
            '<p class="card-subtitle">' +
            escapeHtml(item.cargo) +
            "</p>" +
            "</div>" +
            '<span class="badge ' +
            statusBadgeClass(item.estado) +
            '">' +
            escapeHtml(item.estado) +
            "</span>" +
            "</div>" +
            '<div class="card-meta">' +
            '<span class="meta-pill">Postulación: ' +
            escapeHtml(item.fechaPostulacion) +
            "</span>" +
            '<span class="meta-pill">Etapas registradas: ' +
            item.historial.length +
            "</span>" +
            (state.savedReminders[item.id]
              ? '<span class="badge badge-info">Recordatorio guardado</span>'
              : "") +
            "</div>" +
            '<div class="card-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-action="toggle-history" data-id="' +
            item.id +
            '" aria-expanded="' +
            (isHistoryOpen ? "true" : "false") +
            '">' +
            (isHistoryOpen ? "Ocultar historial" : "Ver historial") +
            "</button>" +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="suggest-step" data-id="' +
            item.id +
            '">Sugerir siguiente paso (Simulación de IA)</button>' +
            (isRetired
              ? '<button type="button" class="btn btn-ghost btn-sm" disabled>Retirada</button>'
              : '<button type="button" class="btn btn-danger btn-sm" data-action="withdraw" data-id="' +
                item.id +
                '">Retirar</button>') +
            "</div>" +
            historyHtml +
            aiHtml +
            "</article>"
          );
        })
        .join("");
    }

    function openWithdrawModal(id, triggerEl) {
      var item = state.items.find(function (p) {
        return p.id === id;
      });
      if (!item) return;
      state.pendingWithdrawId = id;
      state.lastTriggerEl = triggerEl;
      modalDesc.textContent =
        "¿Deseas retirar tu postulación a «" +
        item.cargo +
        "» en " +
        item.empresa +
        "? Si confirmas, su estado cambiará a «Retirada».";
      modalBackdrop.classList.remove("is-hidden");
      btnCancelWithdraw.focus();
    }

    function closeWithdrawModal(wasConfirmed) {
      modalBackdrop.classList.add("is-hidden");
      var targetId = state.pendingWithdrawId;
      state.pendingWithdrawId = null;
      if (!wasConfirmed && state.lastTriggerEl) {
        state.lastTriggerEl.focus();
      } else if (wasConfirmed && targetId) {
        var histBtn = document.querySelector('[data-action="toggle-history"][data-id="' + targetId + '"]');
        if (histBtn) histBtn.focus();
      }
      state.lastTriggerEl = null;
    }

    function resetFilters() {
      state.query = "";
      state.estado = "todos";
      searchInput.value = "";
      estadoSelect.value = "todos";
      renderList();
      showFeedback("Filtros de postulaciones restablecidos.", "info");
      searchInput.focus();
    }

    searchInput.addEventListener("input", function () {
      state.query = searchInput.value;
      renderList();
    });

    estadoSelect.addEventListener("change", function () {
      state.estado = estadoSelect.value;
      renderList();
    });

    clearBtn.addEventListener("click", resetFilters);

    listEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      var id = btn.getAttribute("data-id");

      if (action === "toggle-history") {
        state.openHistoryIds[id] = !state.openHistoryIds[id];
        renderList();
        var updatedBtn = document.querySelector('[data-action="toggle-history"][data-id="' + id + '"]');
        if (updatedBtn) updatedBtn.focus();
      } else if (action === "suggest-step") {
        state.openAiIds[id] = true;
        renderList();
        showFeedback("Simulación de IA: siguiente paso sugerido según el estado actual.", "info");
        var textarea = document.getElementById("reminder-" + id);
        if (textarea) textarea.focus();
      } else if (action === "dismiss-ai") {
        state.openAiIds[id] = false;
        renderList();
        showFeedback("Sugerencia de IA descartada.", "info");
        var aiTrigger = document.querySelector('[data-action="suggest-step"][data-id="' + id + '"]');
        if (aiTrigger) aiTrigger.focus();
      } else if (action === "save-reminder") {
        var field = document.getElementById("reminder-" + id);
        if (field) {
          state.savedReminders[id] = field.value.trim();
          writeStorage("ce_reminders_v1", state.savedReminders);
          renderList();
          showFeedback("Recordatorio editado y guardado.", "success");
          var saveAgain = document.querySelector('[data-action="save-reminder"][data-id="' + id + '"]');
          if (saveAgain) saveAgain.focus();
        }
      } else if (action === "withdraw") {
        openWithdrawModal(id, btn);
      }
    });

    btnCancelWithdraw.addEventListener("click", function () {
      closeWithdrawModal(false);
      showFeedback("Retiro cancelado. La postulación sigue activa.", "info");
    });

    btnConfirmWithdraw.addEventListener("click", function () {
      var id = state.pendingWithdrawId;
      var item = state.items.find(function (p) {
        return p.id === id;
      });
      if (item) {
        item.estado = "Retirada";
        item.historial.push({
          fecha: todayFormatted(),
          etapa: "Retirada",
          detalle: "Retiro confirmado por el usuario."
        });
        writeStorage("ce_postulaciones_v1", state.items);
        renderList();
        showFeedback("Postulación en " + item.empresa + " marcada como «Retirada».", "warning");
      }
      closeWithdrawModal(true);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modalBackdrop.classList.contains("is-hidden")) {
        closeWithdrawModal(false);
        showFeedback("Retiro cancelado. La postulación sigue activa.", "info");
      }
    });

    renderList();
  }

  /* ==============================
   * PANTALLA 3: EXPLORAR CARRERAS
   * ============================== */
  function initCarreras() {
    var allSkills = [
      "Comunicación",
      "Excel avanzado",
      "Análisis de datos",
      "SQL",
      "Diseño visual",
      "Investigación de usuarios",
      "HTML y CSS",
      "JavaScript",
      "Gestión de proyectos",
      "Automatización de procesos"
    ];

    var carrerasData = [
      {
        id: "c1",
        nombre: "Diseño UX / Producto Digital",
        sector: "Producto y Diseño",
        modalidad: "Híbrido",
        transicion: "6 a 9 meses",
        demanda: "Alta",
        nivelEntrada: "Portafolio con 2-3 casos prácticos",
        resumen: "Diseña flujos claros, prototipos interactivos y pruebas con usuarios para aplicaciones y servicios.",
        habilidades: ["Comunicación", "Diseño visual", "Investigación de usuarios", "HTML y CSS"]
      },
      {
        id: "c2",
        nombre: "Analítica de Datos de Negocio",
        sector: "Datos",
        modalidad: "Remoto",
        transicion: "5 a 8 meses",
        demanda: "Muy alta",
        nivelEntrada: "Proyectos de dashboards y consultas SQL",
        resumen: "Transforma datos operativos en tableros e indicadores para decisiones comerciales y de gestión.",
        habilidades: ["Excel avanzado", "Análisis de datos", "SQL", "Comunicación"]
      },
      {
        id: "c3",
        nombre: "Desarrollo Web Frontend",
        sector: "Tecnología",
        modalidad: "Remoto",
        transicion: "6 a 12 meses",
        demanda: "Alta",
        nivelEntrada: "Sitios estáticos e interactivos en GitHub",
        resumen: "Construye interfaces web accesibles y responsivas conectadas a servicios digitales.",
        habilidades: ["HTML y CSS", "JavaScript", "Diseño visual", "Comunicación"]
      },
      {
        id: "c4",
        nombre: "Gestión de Operaciones Digitales",
        sector: "Operaciones Digitales",
        modalidad: "Híbrido",
        transicion: "4 a 6 meses",
        demanda: "Media-Alta",
        nivelEntrada: "Experiencia previa coordinando procesos o equipos",
        resumen: "Optimiza flujos internos, tableros de seguimiento y herramientas colaborativas en empresas digitales.",
        habilidades: ["Gestión de proyectos", "Excel avanzado", "Automatización de procesos", "Comunicación"]
      },
      {
        id: "c5",
        nombre: "Especialista en Automatización y Datos",
        sector: "Tecnología",
        modalidad: "Presencial",
        transicion: "6 a 10 meses",
        demanda: "Alta",
        nivelEntrada: "Flujos automatizados y reportes técnicos",
        resumen: "Integra bases de datos y automatiza tareas repetitivas para áreas financieras y logísticas.",
        habilidades: ["SQL", "Análisis de datos", "Automatización de procesos", "JavaScript"]
      }
    ];

    var state = {
      sector: "todos",
      modalidad: "todas",
      compareIds: readStorage("ce_compare_routes", []),
      isComparing: false,
      missingRouteId: null,
      userSkills: readStorage("ce_user_skills", ["Comunicación", "Excel avanzado", "Análisis de datos"]),
      aiOpen: false
    };

    var sectorSelect = document.getElementById("filter-sector");
    var modalidadSelect = document.getElementById("filter-carrera-modalidad");
    var activeFiltersEl = document.getElementById("active-filters-carreras");
    var clearBtn = document.getElementById("btn-clear-carreras");
    var listEl = document.getElementById("carreras-list");
    var countEl = document.getElementById("carreras-count");

    var slotsEl = document.getElementById("compare-slots");
    var compareCountBadge = document.getElementById("compare-count-badge");
    var compareHelper = document.getElementById("compare-helper");
    var compareBtn = document.getElementById("btn-compare-routes");
    var tableArea = document.getElementById("compare-table-area");
    var missingArea = document.getElementById("missing-skills-area");

    var skillsPicker = document.getElementById("user-skills-picker");
    var aiBtn = document.getElementById("btn-ai-ruta");
    var aiOutput = document.getElementById("ai-ruta-output");

    function getFiltered() {
      return carrerasData.filter(function (c) {
        var matchSector = state.sector === "todos" || c.sector === state.sector;
        var matchMod = state.modalidad === "todas" || c.modalidad === state.modalidad;
        return matchSector && matchMod;
      });
    }

    function renderActiveFilters() {
      var chips = [];
      if (state.sector !== "todos") chips.push("Sector: " + state.sector);
      if (state.modalidad !== "todas") chips.push("Modalidad: " + state.modalidad);

      if (chips.length === 0) {
        activeFiltersEl.innerHTML = "<span>Filtros activos: Ninguno</span>";
      } else {
        activeFiltersEl.innerHTML =
          "<span>Filtros activos:</span>" +
          chips
            .map(function (c) {
              return '<span class="chip">' + escapeHtml(c) + "</span>";
            })
            .join("");
      }
    }

    function renderSkillsPicker() {
      skillsPicker.innerHTML = allSkills
        .map(function (skill) {
          var checked = state.userSkills.indexOf(skill) !== -1;
          return (
            '<label class="skill-toggle">' +
            '<input type="checkbox" value="' +
            escapeHtml(skill) +
            '"' +
            (checked ? " checked" : "") +
            " />" +
            "<span>" +
            escapeHtml(skill) +
            "</span>" +
            "</label>"
          );
        })
        .join("");
    }

    function renderList() {
      var filtered = getFiltered();
      countEl.textContent = filtered.length + (filtered.length === 1 ? " ruta" : " rutas");
      renderActiveFilters();

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="empty-state">' +
          "<p>No hay rutas profesionales con esos filtros.</p>" +
          '<button type="button" id="btn-empty-reset-carreras" class="btn btn-secondary btn-sm">Restablecer filtros</button>' +
          "</div>";
        var resetBtn = document.getElementById("btn-empty-reset-carreras");
        if (resetBtn) resetBtn.addEventListener("click", resetFilters);
        return;
      }

      listEl.innerHTML = filtered
        .map(function (route) {
          var isAdded = state.compareIds.indexOf(route.id) !== -1;
          return (
            '<article class="card' +
            (isAdded ? " is-selected" : "") +
            '">' +
            '<div class="card-top">' +
            "<div>" +
            '<h3 class="card-title">' +
            escapeHtml(route.nombre) +
            "</h3>" +
            '<p class="card-subtitle">' +
            escapeHtml(route.sector) +
            "</p>" +
            "</div>" +
            (isAdded ? '<span class="badge badge-saved">Agregada</span>' : "") +
            "</div>" +
            '<p style="margin:0.45rem 0 0; font-size:0.9rem; color:var(--text-muted);">' +
            escapeHtml(route.resumen) +
            "</p>" +
            '<div class="card-meta">' +
            '<span class="meta-pill">' +
            escapeHtml(route.modalidad) +
            "</span>" +
            '<span class="meta-pill">Transición: ' +
            escapeHtml(route.transicion) +
            "</span>" +
            '<span class="meta-pill">Demanda: ' +
            escapeHtml(route.demanda) +
            "</span>" +
            "</div>" +
            '<div class="card-actions">' +
            '<button type="button" class="btn btn-sm ' +
            (isAdded ? "btn-saved" : "btn-primary") +
            '" data-action="toggle-compare" data-id="' +
            route.id +
            '" aria-pressed="' +
            (isAdded ? "true" : "false") +
            '">' +
            (isAdded ? "Agregada · Quitar" : "Agregar a comparación") +
            "</button>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    function renderComparisonPanel() {
      var selectedRoutes = state.compareIds
        .map(function (id) {
          return carrerasData.find(function (c) {
            return c.id === id;
          });
        })
        .filter(Boolean);

      compareCountBadge.textContent = selectedRoutes.length + " de 2 agregadas";

      var slotHtml = "";
      for (var i = 0; i < 2; i++) {
        var r = selectedRoutes[i];
        if (r) {
          slotHtml +=
            '<div class="slot-box is-filled">' +
            "<span>" +
            escapeHtml(r.nombre) +
            "</span>" +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="remove-compare" data-id="' +
            r.id +
            '" aria-label="Quitar ' +
            escapeHtml(r.nombre) +
            ' de la comparación">Quitar</button>' +
            "</div>";
        } else {
          slotHtml += '<div class="slot-box"><span>Ruta ' + (i + 1) + " sin seleccionar</span></div>";
        }
      }
      slotsEl.innerHTML = slotHtml;

      var ready = selectedRoutes.length === 2;
      compareBtn.disabled = !ready;
      if (ready) {
        compareHelper.textContent = "Listo: pulsa «Comparar» para ver la tabla comparativa.";
      } else {
        compareHelper.textContent =
          "Agrega " + (2 - selectedRoutes.length) + (2 - selectedRoutes.length === 1 ? " ruta más" : " rutas") + " para activar la comparación.";
        state.isComparing = false;
        state.missingRouteId = null;
      }

      if (!state.isComparing || !ready) {
        tableArea.innerHTML = "";
        missingArea.hidden = true;
        missingArea.innerHTML = "";
        return;
      }

      var r1 = selectedRoutes[0];
      var r2 = selectedRoutes[1];

      tableArea.innerHTML =
        '<div class="table-wrap">' +
        '<table class="compare-table">' +
        "<thead>" +
        "<tr>" +
        "<th>Criterio</th>" +
        "<th>" +
        escapeHtml(r1.nombre) +
        "</th>" +
        "<th>" +
        escapeHtml(r2.nombre) +
        "</th>" +
        "</tr>" +
        "</thead>" +
        "<tbody>" +
        "<tr><th>Sector</th><td>" +
        escapeHtml(r1.sector) +
        "</td><td>" +
        escapeHtml(r2.sector) +
        "</td></tr>" +
        "<tr><th>Modalidad</th><td>" +
        escapeHtml(r1.modalidad) +
        "</td><td>" +
        escapeHtml(r2.modalidad) +
        "</td></tr>" +
        "<tr><th>Transición</th><td>" +
        escapeHtml(r1.transicion) +
        "</td><td>" +
        escapeHtml(r2.transicion) +
        "</td></tr>" +
        "<tr><th>Demanda</th><td>" +
        escapeHtml(r1.demanda) +
        "</td><td>" +
        escapeHtml(r2.demanda) +
        "</td></tr>" +
        "<tr><th>Entrada</th><td>" +
        escapeHtml(r1.nivelEntrada) +
        "</td><td>" +
        escapeHtml(r2.nivelEntrada) +
        "</td></tr>" +
        "<tr><th>Habilidades clave</th><td>" +
        escapeHtml(r1.habilidades.join(", ")) +
        "</td><td>" +
        escapeHtml(r2.habilidades.join(", ")) +
        "</td></tr>" +
        "<tr><th>Acciones</th>" +
        '<td><div class="table-action-group">' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="missing-skills" data-id="' +
        r1.id +
        '">Ver habilidades faltantes</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="remove-compare" data-id="' +
        r1.id +
        '">Quitar</button>' +
        "</div></td>" +
        '<td><div class="table-action-group">' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="missing-skills" data-id="' +
        r2.id +
        '">Ver habilidades faltantes</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="remove-compare" data-id="' +
        r2.id +
        '">Quitar</button>' +
        "</div></td>" +
        "</tr>" +
        "</tbody>" +
        "</table>" +
        "</div>";

      renderMissingSkills();
    }

    function renderMissingSkills() {
      if (!state.missingRouteId || state.compareIds.indexOf(state.missingRouteId) === -1) {
        missingArea.hidden = true;
        missingArea.innerHTML = "";
        return;
      }

      var route = carrerasData.find(function (c) {
        return c.id === state.missingRouteId;
      });
      if (!route) return;

      var matched = route.habilidades.filter(function (h) {
        return state.userSkills.indexOf(h) !== -1;
      });
      var missing = route.habilidades.filter(function (h) {
        return state.userSkills.indexOf(h) === -1;
      });

      missingArea.hidden = false;
      missingArea.innerHTML =
        '<div class="missing-box">' +
        '<div class="card-top">' +
        "<div>" +
        '<h3 style="margin:0; font-size:1rem; color:var(--primary);">Habilidades faltantes: ' +
        escapeHtml(route.nombre) +
        "</h3>" +
        '<p class="card-subtitle">Comparado con las ' +
        state.userSkills.length +
        " habilidades marcadas en tu perfil.</p>" +
        "</div>" +
        '<button type="button" id="btn-close-missing" class="btn btn-ghost btn-sm">Cerrar detalle</button>' +
        "</div>" +
        '<p style="margin:0.65rem 0 0.35rem;"><strong>Ya coinciden contigo (' +
        matched.length +
        "):</strong> " +
        (matched.length ? escapeHtml(matched.join(", ")) : "Ninguna seleccionada aún.") +
        "</p>" +
        '<p style="margin:0.35rem 0 0.35rem;"><strong>Te faltan por desarrollar (' +
        missing.length +
        "):</strong></p>" +
        (missing.length
          ? '<ul class="detail-list">' +
            missing
              .map(function (m) {
                return "<li>" + escapeHtml(m) + "</li>";
              })
              .join("") +
            "</ul>"
          : '<p style="margin:0; color:var(--success-text); font-weight:600;">¡Ya cuentas con todas las habilidades clave de esta ruta!</p>') +
        "</div>";

      var closeBtn = document.getElementById("btn-close-missing");
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          var prevId = state.missingRouteId;
          state.missingRouteId = null;
          renderMissingSkills();
          showFeedback("Detalle de habilidades faltantes cerrado.", "info");
          var prevTrigger = document.querySelector('[data-action="missing-skills"][data-id="' + prevId + '"]');
          if (prevTrigger) prevTrigger.focus();
        });
      }
    }

    /* Simulación de IA: Sugerir ruta */
    function renderAiRuta() {
      if (!state.aiOpen) {
        aiOutput.hidden = true;
        aiOutput.innerHTML = "";
        return;
      }
      aiOutput.hidden = false;

      if (state.userSkills.length === 0) {
        aiOutput.innerHTML =
          "<h3>Selecciona al menos una habilidad</h3>" +
          '<p class="ai-reason">Marca una o más habilidades arriba para identificar qué ruta profesional coincide mejor con tu perfil actual.</p>' +
          '<div class="card-actions">' +
          '<button type="button" id="btn-ai-recalc-ruta" class="btn btn-primary btn-sm">Recalcular</button>' +
          '<button type="button" id="btn-ai-dismiss-ruta" class="btn btn-ghost btn-sm">Descartar</button>' +
          "</div>";
      } else {
        var pool = getFiltered();
        var usedFallback = false;
        if (pool.length === 0) {
          pool = carrerasData;
          usedFallback = true;
        }

        var scored = pool
          .map(function (route) {
            var matched = route.habilidades.filter(function (h) {
              return state.userSkills.indexOf(h) !== -1;
            });
            var missing = route.habilidades.filter(function (h) {
              return state.userSkills.indexOf(h) === -1;
            });
            return { route: route, matched: matched, missing: missing };
          })
          .sort(function (a, b) {
            return b.matched.length - a.matched.length;
          });

        var best = scored[0];
        var alreadyAdded = state.compareIds.indexOf(best.route.id) !== -1;

        aiOutput.innerHTML =
          '<div class="card-top">' +
          "<div>" +
          "<h3>Ruta sugerida: " +
          escapeHtml(best.route.nombre) +
          " (" +
          escapeHtml(best.route.sector) +
          ")</h3>" +
          '<p class="ai-reason"><strong>Por qué encaja con tu perfil:</strong> ' +
          (best.matched.length > 0
            ? "Coincides en " +
              best.matched.length +
              " de " +
              best.route.habilidades.length +
              " habilidades clave: <strong>" +
              escapeHtml(best.matched.join(", ")) +
              "</strong>."
            : "Ninguna de tus habilidades marcadas coincide directamente todavía; esta ruta tiene la menor brecha inicial.") +
          (best.missing.length > 0
            ? " Habilidades por desarrollar: " + escapeHtml(best.missing.join(", ")) + "."
            : " Cubres todas las habilidades clave listadas.") +
          (usedFallback ? " (Se evaluó el catálogo completo porque los filtros actuales no tenían rutas.)" : "") +
          "</p>" +
          "</div>" +
          '<span class="badge badge-info">Simulación de IA</span>' +
          "</div>" +
          '<div class="card-actions">' +
          '<button type="button" id="btn-ai-add-route" class="btn btn-primary btn-sm" data-id="' +
          best.route.id +
          '"' +
          (alreadyAdded ? " disabled" : "") +
          ">" +
          (alreadyAdded ? "Ya agregada a comparación" : "Agregar sugerencia a comparación") +
          "</button>" +
          '<button type="button" id="btn-ai-recalc-ruta" class="btn btn-secondary btn-sm">Recalcular con habilidades marcadas</button>' +
          '<button type="button" id="btn-ai-dismiss-ruta" class="btn btn-ghost btn-sm">Descartar</button>' +
          "</div>";
      }

      var addSugBtn = document.getElementById("btn-ai-add-route");
      if (addSugBtn) {
        addSugBtn.addEventListener("click", function () {
          var id = addSugBtn.getAttribute("data-id");
          toggleCompare(id);
          renderAiRuta();
        });
      }

      var recalcBtn = document.getElementById("btn-ai-recalc-ruta");
      if (recalcBtn) {
        recalcBtn.addEventListener("click", function () {
          renderAiRuta();
          showFeedback("Sugerencia de ruta recalculada con tus habilidades seleccionadas.", "success");
        });
      }

      var dismissBtn = document.getElementById("btn-ai-dismiss-ruta");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", function () {
          state.aiOpen = false;
          renderAiRuta();
          showFeedback("Sugerencia de ruta descartada.", "info");
          aiBtn.focus();
        });
      }
    }

    function toggleCompare(id, refocusSelector) {
      var idx = state.compareIds.indexOf(id);
      var route = carrerasData.find(function (c) {
        return c.id === id;
      });
      if (!route) return;

      if (idx !== -1) {
        state.compareIds.splice(idx, 1);
        if (state.missingRouteId === id) state.missingRouteId = null;
        showFeedback("Ruta quitada de la comparación: «" + route.nombre + "».", "info");
      } else {
        if (state.compareIds.length >= 2) {
          showFeedback(
            "Ya tienes 2 rutas agregadas. Quita una en el panel derecho para agregar «" + route.nombre + "».",
            "warning"
          );
          return;
        }
        state.compareIds.push(id);
        showFeedback(
          "Ruta agregada a comparación: «" + route.nombre + "» (" + state.compareIds.length + "/2).",
          "success"
        );
      }

      writeStorage("ce_compare_routes", state.compareIds);
      renderList();
      renderComparisonPanel();
      if (state.aiOpen) renderAiRuta();

      if (refocusSelector) {
        var el = document.querySelector(refocusSelector);
        if (el) el.focus();
      }
    }

    function resetFilters() {
      state.sector = "todos";
      state.modalidad = "todas";
      sectorSelect.value = "todos";
      modalidadSelect.value = "todas";
      renderList();
      if (state.aiOpen) renderAiRuta();
      showFeedback("Filtros de carreras restablecidos.", "info");
      sectorSelect.focus();
    }

    sectorSelect.addEventListener("change", function () {
      state.sector = sectorSelect.value;
      renderList();
      if (state.aiOpen) renderAiRuta();
    });

    modalidadSelect.addEventListener("change", function () {
      state.modalidad = modalidadSelect.value;
      renderList();
      if (state.aiOpen) renderAiRuta();
    });

    clearBtn.addEventListener("click", resetFilters);

    skillsPicker.addEventListener("change", function (e) {
      if (e.target.type !== "checkbox") return;
      var val = e.target.value;
      var idx = state.userSkills.indexOf(val);
      if (e.target.checked && idx === -1) {
        state.userSkills.push(val);
      } else if (!e.target.checked && idx !== -1) {
        state.userSkills.splice(idx, 1);
      }
      writeStorage("ce_user_skills", state.userSkills);
      if (state.missingRouteId) renderMissingSkills();
      if (state.aiOpen) renderAiRuta();
    });

    listEl.addEventListener("click", function (e) {
      var btn = e.target.closest('button[data-action="toggle-compare"]');
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      toggleCompare(id, '[data-action="toggle-compare"][data-id="' + id + '"]');
    });

    compareBtn.addEventListener("click", function () {
      if (state.compareIds.length !== 2) return;
      state.isComparing = true;
      renderComparisonPanel();
      showFeedback("Tabla comparativa generada para las 2 rutas seleccionadas.", "success");
    });

    document.querySelector(".detail-panel").addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-action");
      var id = btn.getAttribute("data-id");

      if (action === "remove-compare") {
        toggleCompare(id);
      } else if (action === "missing-skills") {
        state.missingRouteId = id;
        renderMissingSkills();
        var route = carrerasData.find(function (c) {
          return c.id === id;
        });
        showFeedback(
          "Mostrando habilidades faltantes para «" + (route ? route.nombre : "la ruta") + "».",
          "info"
        );
      }
    });

    aiBtn.addEventListener("click", function () {
      state.aiOpen = true;
      renderAiRuta();
      showFeedback("Simulación de IA: ruta sugerida según tus habilidades marcadas.", "info");
    });

    renderSkillsPicker();
    renderList();
    renderComparisonPanel();
  }

  /* ==============================
   * INICIALIZACIÓN POR PANTALLA
   * ============================== */
  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "practicas") initPracticas();
    if (page === "postulaciones") initPostulaciones();
    if (page === "carreras") initCarreras();
  });
})();
