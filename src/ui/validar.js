import axios from "axios";

// Validación dentro del formulario: duplicados, teléfono y espacios en la contraseña
const api = import.meta.env.VITE_API_URL;
const SCOPE = ".modal, .offcanvas-end, form";
const cache = new WeakMap();

const groupOf = (input) => {
  let node = input.parentElement;
  for (let i = 0; node && i < 4; i++, node = node.parentElement) {
    if (node.querySelector(":scope > label")) return node;
  }
  return input.parentElement;
};
const fieldOf = (input) => {
  const label = (groupOf(input).querySelector("label")?.textContent || input.placeholder || "").toLowerCase();
  if (label.includes("contraseña")) return label.includes("actual") ? null : "password";
  if (label.includes("teléfono")) return "telefono";
  if (label.includes("correo")) return "email";
  if (label.includes("usuario")) return "user";
  return null;
};

async function recordsFor(scope) {
  const title = scope.querySelector(".modal-title, .offcanvas-title")?.textContent.toLowerCase() || "";
  const kind = title.includes("trabajador") ? "worker" : title.includes("administrador") ? "admin" : null;
  if (!kind) return null;
  if (!cache.has(scope)) {
    cache.set(scope, axios.get(api + "/" + kind + "/").then(({ data }) => ({
      kind, list: Array.isArray(data) ? data : data.body || [],
    })));
  }
  return cache.get(scope);
}

function paint(input, message) {
  const group = groupOf(input);
  let node = group.querySelector(":scope > .live-error");
  if (!message) {
    node?.remove();
    if (input.dataset.invalid) input.classList.remove("is-invalid");
    delete input.dataset.invalid;
    return;
  }
  if (!node) {
    node = document.createElement("div");
    node.className = "live-error text-danger small mt-1 px-0";
    node.setAttribute("role", "alert");
    group.append(node);
  }
  node.textContent = "⚠ " + message;
  input.dataset.invalid = "1";
  input.classList.remove("is-valid");
  input.classList.add("is-invalid");
}

async function check(input) {
  const field = fieldOf(input);
  if (!field) return true;
  const value = input.value;
  let message = "";
  if (field === "password") {
    if (/\s/.test(value)) message = "La contraseña no debe tener espacios en blanco";
  } else if (field === "telefono" && value && !/^\d{10}$/.test(value)) {
    message = "El teléfono debe tener exactamente 10 dígitos";
  } else {
    const data = await recordsFor(input.closest(".modal, .offcanvas-end") || document.body).catch(() => null);
    const current = value.trim().toLowerCase();
    // El valor que ya tenía este registro no cuenta como duplicado
    if (data && current && current !== (input.dataset.original || "").trim().toLowerCase()) {
      const key = field === "user" ? (data.kind === "worker" ? "userWorker" : "userAdmin") : field;
      if (data.list.some((r) => String(r[key] || "").toLowerCase() === current)) {
        message = { user: "Ese usuario ya existe", email: "Ese correo ya está registrado", telefono: "Ese teléfono ya está registrado" }[field];
      }
    }
  }
  if (input.value === value) paint(input, message);
  return !message;
}

const isField = (el) => el.tagName === "INPUT" && el.closest(SCOPE);
document.addEventListener("focusin", ({ target }) => {
  if (isField(target) && target.dataset.original === undefined) target.dataset.original = target.value;
});
document.addEventListener("input", ({ target }) => { if (isField(target)) setTimeout(() => check(target), 0); });

// Frena el botón de guardar mientras haya errores
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  const scope = button?.closest(SCOPE);
  if (!scope || button.dataset.checked || !/guardar|crear|añadir|registrar|cambiar|actualizar|enviar/i.test(button.textContent)) return;
  event.preventDefault();
  event.stopPropagation();
  const root = button.closest(".modal, .offcanvas-end") || scope;
  const editing = /modificar|editar/i.test(root.querySelector(".modal-title, .offcanvas-title")?.textContent || "");
  const inputs = [...root.querySelectorAll("input")];
  inputs.forEach((i) => { if (i.dataset.original === undefined) i.dataset.original = editing ? i.value : ""; });
  const results = await Promise.all(inputs.map(check));
  if (results.every(Boolean)) {
    button.dataset.checked = "1";
    button.click();
    delete button.dataset.checked;
  } else {
    root.querySelector("[data-invalid]")?.focus();
  }
}, true);
