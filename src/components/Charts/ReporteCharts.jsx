import React, { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL || "";

/* 
  Responsiveness and layout improvements:
  - Charts stack on small screens and sit side-by-side on md+.
  - Chart drawing uses container width to set size (keeps aspect ratio).
  - Avoid duplicate requests and handle empty responses gracefully.
  - Re-draw charts on window resize.
  - Friendly fallback when Google Charts isn't loaded.
*/

const BotonConContenido = ({ contenidoInicial, contenidoHover, contenidoBoton, onClick }) => {
  const [hover, setHover] = useState(false);

  return (
    <div className="mb-3 text-center">
      <button
        className={`btn ${hover ? "btn-outline-success" : "btn-success"} w-100 py-3`}
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          transition: "all 0.18s ease",
          fontWeight: 600,
        }}
      >
        {hover ? contenidoHover : contenidoInicial}
      </button>
      {contenidoBoton}
    </div>
  );
};

const useGoogleCharts = () => {
  // small helper to ensure google charts ready
  const readyRef = useRef(false);
  const load = () =>
    new Promise((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if (window.google && window.google.charts && readyRef.current) return resolve(true);

      if (window.google && window.google.charts) {
        window.google.charts.load("current", { packages: ["corechart"] });
        window.google.charts.setOnLoadCallback(() => {
          readyRef.current = true;
          resolve(true);
        });
      } else {
        // If google global is not present, try to load the loader script
        const id = "google-charts-loader";
        if (!document.getElementById(id)) {
          const script = document.createElement("script");
          script.id = id;
          script.src = "https://www.gstatic.com/charts/loader.js";
          script.onload = () => {
            window.google.charts.load("current", { packages: ["corechart"] });
            window.google.charts.setOnLoadCallback(() => {
              readyRef.current = true;
              resolve(true);
            });
          };
          script.onerror = () => resolve(false);
          document.head.appendChild(script);
        } else {
          // already appending/loading
          const check = setInterval(() => {
            if (window.google && window.google.charts) {
              clearInterval(check);
              window.google.charts.load("current", { packages: ["corechart"] });
              window.google.charts.setOnLoadCallback(() => {
                readyRef.current = true;
                resolve(true);
              });
            }
          }, 200);
        }
      }
    });

  return { load, isReady: () => readyRef.current };
};

const ContenidoBoton1 = ({ onClick }) => {
  const [divisiones, setDivisiones] = useState([]);
  const chartTotalRef = useRef(null);
  const chartActualRef = useRef(null);
  const charts = useGoogleCharts();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`${apiUrl}/division/saldos`);
        // support different shapes: body or direct array
        const data = res.data?.body ?? res.data ?? [];
        setDivisiones(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al obtener los saldos de las divisiones:", error);
        setDivisiones([]);
      }
    };
    fetchData();
  }, []);

  const drawCharts = async () => {
    const ready = await charts.load();
    if (!ready || !window.google) return;

    const elTotal = chartTotalRef.current;
    const elActual = chartActualRef.current;
    if (!elTotal || !elActual) return;

    // Build DataTables
    const dataTotal = new window.google.visualization.DataTable();
    dataTotal.addColumn("string", "División");
    dataTotal.addColumn("number", "Saldo Total");
    divisiones.forEach((d) => {
      const name = d.name ?? "Sin nombre";
      const val = Number(d.saldototal ?? d.saldoTotal ?? d.saldotot ?? 0) || 0;
      dataTotal.addRow([name, val]);
    });

    const dataActual = new window.google.visualization.DataTable();
    dataActual.addColumn("string", "División");
    dataActual.addColumn("number", "Saldo Actual");
    divisiones.forEach((d) => {
      const name = d.name ?? "Sin nombre";
      const val = Number(d.saldo ?? d.saldoActual ?? d.current ?? 0) || 0;
      dataActual.addRow([name, val]);
    });

    // Responsive sizing using container widths
    const totalWidth = Math.max(300, Math.floor(elTotal.clientWidth));
    const actualWidth = Math.max(300, Math.floor(elActual.clientWidth));
    const height = Math.max(250, Math.floor(Math.min(totalWidth, actualWidth) * 0.62));

    const options = {
      title: "",
      width: totalWidth,
      height,
      chartArea: { left: 10, top: 20, width: "100%", height: "75%" },
      legend: { position: "right", textStyle: { fontSize: 12 } },
      pieHole: 0.4,
    };

    const options2 = { ...options, width: actualWidth };

    const chartTotal = new window.google.visualization.PieChart(elTotal);
    chartTotal.draw(dataTotal, options);

    const chartActual = new window.google.visualization.PieChart(elActual);
    chartActual.draw(dataActual, options2);
  };

  useEffect(() => {
    if (divisiones.length > 0) drawCharts();
    // redraw on resize
    const onResize = () => {
      if (divisiones.length > 0) drawCharts();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [divisiones]);

  return (
    <div className="py-3">
      <div className="justify-content-between mb-3 align-items-start d-flex">
        <h3 className="mb-0 text-success">Comparativa de Saldos</h3>
        <button className="btn btn-success" onClick={onClick}>Volver</button>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="flex-column p-3 h-100 border rounded d-flex">
            <h5 className="text-success">Saldos Totales por División</h5>
            <div ref={chartTotalRef} id="chart_div_total" style={{ width: "100%", height: 360 }} />
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="flex-column p-3 h-100 border rounded d-flex">
            <h5 className="text-success">Saldos Actuales por División</h5>
            <div ref={chartActualRef} id="chart_div_actual" style={{ width: "100%", height: 360 }} />
          </div>
        </div>
      </div>

      {divisiones.length === 0 && (
        <div className="mt-4 text-center text-muted">No hay datos para mostrar.</div>
      )}
    </div>
  );
};

const ContenidoBoton2 = ({ onClick }) => {
  const [divisiones, setDivisiones] = useState([]);
  const [selectedDivision, setSelectedDivision] = useState("");
  const [saldosTrabajadores, setSaldosTrabajadores] = useState([]);
  const [saldosTotales, setSaldosTotales] = useState([]);
  const chartTotalRef = useRef(null);
  const chartActualRef = useRef(null);
  const charts = useGoogleCharts();

  useEffect(() => {
    const fetchDivs = async () => {
      try {
        const res = await axios.get(`${apiUrl}/division/`);
        const data = res.data?.body ?? res.data ?? [];
        setDivisiones(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error al obtener las divisiones:", err);
        setDivisiones([]);
      }
    };
    fetchDivs();
  }, []);

  useEffect(() => {
    const fetchSaldos = async () => {
      if (!selectedDivision) {
        setSaldosTrabajadores([]);
        setSaldosTotales([]);
        return;
      }
      try {
        const res = await axios.get(`${apiUrl}/worker/saldosPorDivision/${selectedDivision}`);
        const data = res.data?.body ?? res.data ?? [];
        // if API returns both "saldototal" and "saldo" per worker in the same array
        setSaldosTotales(Array.isArray(data) ? data : []);
        setSaldosTrabajadores(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error al obtener saldos por división:", err);
        setSaldosTrabajadores([]);
        setSaldosTotales([]);
      }
    };
    fetchSaldos();
  }, [selectedDivision]);

  const drawCharts = async () => {
    const ready = await charts.load();
    if (!ready || !window.google) return;

    const elTotal = chartTotalRef.current;
    const elActual = chartActualRef.current;
    if (!elTotal || !elActual) return;

    const dataTotal = new window.google.visualization.DataTable();
    dataTotal.addColumn("string", "Trabajador");
    dataTotal.addColumn("number", "Saldo Total");
    saldosTotales.forEach((t) => {
      const name = t.name ?? t.fullName ?? "Sin nombre";
      const value = Number(t.saldototal ?? t.saldoTotal ?? 0) || 0;
      dataTotal.addRow([name, value]);
    });

    const dataActual = new window.google.visualization.DataTable();
    dataActual.addColumn("string", "Trabajador");
    dataActual.addColumn("number", "Saldo Actual");
    saldosTrabajadores.forEach((t) => {
      const name = t.name ?? t.fullName ?? "Sin nombre";
      const value = Number(t.saldo ?? 0) || 0;
      dataActual.addRow([name, value]);
    });

    const totalWidth = Math.max(300, elTotal.clientWidth);
    const actualWidth = Math.max(300, elActual.clientWidth);
    const height = Math.max(250, Math.floor(Math.min(totalWidth, actualWidth) * 0.62));

    const options = {
      width: totalWidth,
      height,
      chartArea: { left: 10, top: 20, width: "100%", height: "75%" },
      legend: { position: "right" },
      pieHole: 0.35,
    };

    const options2 = { ...options, width: actualWidth };

    const chart1 = new window.google.visualization.PieChart(elTotal);
    chart1.draw(dataTotal, options);

    const chart2 = new window.google.visualization.PieChart(elActual);
    chart2.draw(dataActual, options2);
  };

  useEffect(() => {
    if ((saldosTotales?.length || 0) > 0 || (saldosTrabajadores?.length || 0) > 0) {
      drawCharts();
    }
    const onResize = () => {
      if ((saldosTotales?.length || 0) > 0 || (saldosTrabajadores?.length || 0) > 0) {
        drawCharts();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saldosTotales, saldosTrabajadores]);

  return (
    <div className="py-3">
      <div className="justify-content-between mb-3 align-items-start d-flex">
        <h3 className="mb-0 text-success">Saldos por Trabajador</h3>
        <button className="btn btn-success" onClick={onClick}>Volver</button>
      </div>

      <div className="mb-3">
        <div className="form-floating">
          <select
            className="form-select"
            id="selectDivision"
            value={selectedDivision}
            onChange={(e) => setSelectedDivision(e.target.value)}
          >
            <option value="">Selecciona una división</option>
            {divisiones.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <label htmlFor="selectDivision">División</label>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <div className="flex-column p-3 h-100 border rounded d-flex">
            <h5 className="text-success">Saldos Totales por Trabajador</h5>
            <div ref={chartTotalRef} id="chart_div_total_workers" style={{ width: "100%", height: 360 }} />
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="flex-column p-3 h-100 border rounded d-flex">
            <h5 className="text-success">Saldos Actuales por Trabajador</h5>
            <div ref={chartActualRef} id="chart_div_actual_workers" style={{ width: "100%", height: 360 }} />
          </div>
        </div>
      </div>

      {(!saldosTotales.length && !saldosTrabajadores.length) && (
        <div className="mt-4 text-center text-muted">Selecciona una división con datos para ver las gráficas.</div>
      )}
    </div>
  );
};

const App = () => {
  const [currentPage, setCurrentPage] = useState("main");

  return (
    <div className="container-fluid py-4">
      <div className="container">
        {currentPage === "main" && (
          <div className="justify-content-center row">
            <div className="col-12 col-md-8 col-lg-6">
              <BotonConContenido
                contenidoInicial="Saldos por Divisiones"
                contenidoHover="Observa el saldo total de cada división"
                onClick={() => setCurrentPage("divisiones")}
              />
              <BotonConContenido
                contenidoInicial="Saldos por Trabajador"
                contenidoHover="Observa el saldo total de cada trabajador por división"
                onClick={() => setCurrentPage("trabajador")}
              />
            </div>
          </div>
        )}

        {currentPage === "divisiones" && <ContenidoBoton1 onClick={() => setCurrentPage("main")} />}

        {currentPage === "trabajador" && <ContenidoBoton2 onClick={() => setCurrentPage("main")} />}
      </div>
    </div>
  );
};

export default App;
