import axios from "axios";
import Swal from "sweetalert2";
import "./ui.css";

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};

// Avisos: se cierran a los 10 s o con la X, y sobreviven a una recarga
const box = document.body.appendChild(el("div", "toasts"));
box.setAttribute("aria-live", "polite");
const ICONS = { success: "✔", error: "✖", warning: "⚠", info: "ℹ" };
let pending = JSON.parse(sessionStorage.getItem("toasts") || "[]");
const save = () => sessionStorage.setItem("toasts", JSON.stringify(pending));
function show(t) {
  const node = el("div", "toast-x " + t.icon);
  const body = el("div");
  body.append(el("strong", "", t.title), el("small", "", t.text));
  const close = el("button", "", "×");
  close.setAttribute("aria-label", "Cerrar aviso");
  const remove = () => { node.remove(); pending = pending.filter((p) => p.id !== t.id); save(); };
  close.onclick = remove;
  node.append(el("b", "", ICONS[t.icon]), body, close, el("i"));
  box.append(node);
  setTimeout(remove, Math.max(t.until - Date.now(), 0));
}
pending = pending.filter((t) => t.until > Date.now());
pending.forEach(show);

const fire = Swal.fire.bind(Swal);
Swal.fire = (...args) => {
  const o = typeof args[0] === "string" ? { title: args[0], text: args[1], icon: args[2] } : args[0];
  if (!ICONS[o.icon] || o.showCancelButton || o.showDenyButton || o.input || o.html) return fire(...args);
  const t = { id: Date.now() + Math.random(), icon: o.icon, title: o.title || "", text: o.text || "", until: Date.now() + 10000 };
  pending.push(t); save(); show(t);
  setTimeout(() => o.didClose?.(), 0);
  return Promise.resolve({ isConfirmed: true });
};

// Barra de carga en cada petición
let active = 0;
const bar = el("div", "loader");
const done = () => { if (--active <= 0) bar.remove(); };
axios.interceptors.request.use((c) => { active++; document.body.append(bar); return c; });
axios.interceptors.response.use((r) => { done(); return r; }, (e) => { done(); return Promise.reject(e); });

// Pantalla de bienvenida, una vez por sesión
if (location.pathname === "/" && !sessionStorage.getItem("splash")) {
  sessionStorage.setItem("splash", "1");
  const splash = el("div", "splash");
  const img = el("img");
  img.src = "/assets/images/SIPRE1.png";
  img.alt = "SIPRE";
  splash.append(img);
  document.body.append(splash);
  setTimeout(() => splash.remove(), 2400);
}
