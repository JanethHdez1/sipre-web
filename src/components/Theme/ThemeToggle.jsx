import React, { useEffect, useState } from "react";

const ThemeToggle = () => {
  const [theme, setTheme] = useState(document.documentElement.dataset.bsTheme || "light");

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <button type="button" className="btn btn-sipre rounded-pill shadow theme-toggle"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      {theme === "dark" ? "Modo claro" : "Modo oscuro"}
    </button>
  );
};

export default ThemeToggle;
