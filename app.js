/* EcoHábitos - comportamiento accesible */
(function () {
  "use strict";
  const root = document.documentElement;

  /* ---------- Tema claro / oscuro ---------- */
  const saved = localStorage.getItem("tema");
  if (saved) root.setAttribute("data-theme", saved);
  const themeBtn = document.getElementById("theme-toggle");
  function isDark() {
    const t = root.getAttribute("data-theme");
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeBtn() {
    if (!themeBtn) return;
    themeBtn.setAttribute("aria-pressed", String(isDark()));
    themeBtn.textContent = isDark() ? "Modo claro" : "Modo oscuro";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("tema", next);
      syncThemeBtn();
    });
    syncThemeBtn();
  }

  /* ---------- Mostrar / ocultar contraseña (3.3.8: pegar permitido) ---------- */
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.togglePw);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.textContent = show ? "Ocultar" : "Mostrar";
    });
  });

  /* ---------- Validación de formularios ---------- */
  function message(f) {
    const v = f.value.trim();
    const name = f.dataset.label || "Este campo";
    if (f.required && !v) return `${name} es obligatorio.`;
    if (f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
      return "Escribe un correo válido, por ejemplo: nombre@correo.com.";
    if (f.minLength > 0 && v && v.length < f.minLength)
      return `${name} debe tener al menos ${f.minLength} caracteres (tienes ${v.length}).`;
    if (f.dataset.pattern && v && !new RegExp(f.dataset.pattern).test(f.value))
      return f.dataset.patternMsg || `${name} no tiene un formato válido.`;
    if (f.dataset.match) {
      const other = document.getElementById(f.dataset.match);
      if (other && f.value !== other.value) return "Las contraseñas no coinciden.";
    }
    return "";
  }
  function setError(f, msg) {
    const err = document.getElementById(f.id + "-error");
    if (msg) {
      f.setAttribute("aria-invalid", "true");
      err.textContent = msg;
      err.hidden = false;
    } else {
      f.removeAttribute("aria-invalid");
      err.textContent = "";
      err.hidden = true;
    }
    return !msg;
  }
  document.querySelectorAll("form[data-validate]").forEach((form) => {
    form.setAttribute("novalidate", "");
    const fields = [...form.querySelectorAll("input[required], input[data-pattern], select[required]")];
    const summary = form.parentElement.querySelector(".summary");
    fields.forEach((f) => f.addEventListener("blur", () => setError(f, message(f))));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = fields.filter((f) => !setError(f, message(f)));
      if (bad.length) {
        summary.hidden = false;
        const list = summary.querySelector("ul");
        list.innerHTML = "";
        bad.forEach((f) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = "#" + f.id;
          a.textContent = message(f);
          a.addEventListener("click", (ev) => { ev.preventDefault(); f.focus(); });
          li.appendChild(a);
          list.appendChild(li);
        });
        summary.focus();
        return;
      }
      if (summary) summary.hidden = true;
      const nombre = form.querySelector("#nombre");
      if (nombre) sessionStorage.setItem("nombre", nombre.value.trim());
      const ok = form.parentElement.querySelector(".status");
      if (ok) { ok.hidden = false; ok.focus(); }
      setTimeout(() => (location.href = form.dataset.redirect || "panel.html"), 1200);
    });
  });

  /* ---------- Panel de hábitos ---------- */
  const list = document.getElementById("habit-list");
  if (list) {
    const progress = document.getElementById("progress");
    const text = document.getElementById("progress-text");
    const saludo = document.getElementById("saludo");
    const n = sessionStorage.getItem("nombre");
    if (n && saludo) saludo.textContent = `Hola, ${n}`;
    function update() {
      const boxes = list.querySelectorAll("input[type=checkbox]");
      const done = [...boxes].filter((b) => b.checked).length;
      progress.max = boxes.length || 1;
      progress.value = done;
      text.textContent = `${done} de ${boxes.length} hábitos completados hoy`;
    }
    list.addEventListener("change", update);
    const addForm = document.getElementById("add-habit");
    const nameInput = document.getElementById("nuevo");
    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = message(nameInput);
      if (!setError(nameInput, msg)) { nameInput.focus(); return; }
      const id = "h" + Date.now();
      const li = document.createElement("li");
      li.innerHTML = `<label class="check" for="${id}"><input type="checkbox" id="${id}"><span></span></label>`;
      li.querySelector("span").textContent = nameInput.value.trim();
      list.appendChild(li);
      nameInput.value = "";
      update();
      nameInput.focus();
    });
    update();
  }
})();
