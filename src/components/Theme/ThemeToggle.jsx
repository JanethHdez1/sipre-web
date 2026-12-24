import React, { useSyncExternalStore } from "react";
import { FiMoon, FiSun } from "react-icons/fi";

const root = document.documentElement;
const subscribe = (fn) => {
  const observer = new MutationObserver(fn);
  observer.observe(root, { attributes: true, attributeFilter: ["data-bs-theme"] });
  return () => observer.disconnect();
};

const ThemeToggle = ({ inline }) => {
  const dark = useSyncExternalStore(subscribe, () => root.dataset.bsTheme) === "dark";
  const label = dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  const toggle = () => {
    root.dataset.bsTheme = dark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.bsTheme);
  };
  return (
    <button type="button" className={"theme-btn " + (inline ? "header-theme" : "theme-floating")}
      onClick={toggle} aria-label={label} title={label}>
      {dark ? <FiSun /> : <FiMoon />}
    </button>
  );
};

export default ThemeToggle;
