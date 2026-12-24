import React, { useState, useEffect } from "react";
import {
  Button,
  Container,
  Modal,
  Row,
  Form,
  Card,
  Col,
} from "react-bootstrap";
import { AiFillEdit } from "react-icons/ai";
import { HiArrowSmRight, HiArrowSmLeft } from "react-icons/hi";
import { FaPlus } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import axios from "axios";
import Swal from "sweetalert2";

const apiUrl = import.meta.env.VITE_API_URL;

const ConsultaCompras = () => {
  const [compras, setCompras] = useState([]);
  const [divisiones, setDivisiones] = useState([]);
  const [divisionMap, setDivisionMap] = useState({});
  const [trabajadores, setTrabajadores] = useState([]);
  const [trabajadoresMap, setTrabajadoresMap] = useState({});
  const [tablaHabilitada, setTablaHabilitada] = useState(true);
  const [imagenUrl, setImagenUrl] = useState("");
  const [showViewMore, setShowViewMore] = useState(false);
  const [viewMoreData, setViewMoreData] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    const fetchDivisiones = async () => {
      try {
        const response = await axios.get(`${apiUrl}/division/`);
        const data = response.data?.body || [];
        setDivisiones(data);
        const map = {};
        data.forEach((d) => {
          map[d.id] = d;
        });
        setDivisionMap(map);
      } catch (error) {
        console.error("Error al obtener las divisiones:", error);
        setDivisiones([]);
        setDivisionMap({});
      }
    };

    fetchDivisiones();
  }, []);

  useEffect(() => {
    const fetchTrabajadores = async () => {
      try {
        const response = await axios.get(`${apiUrl}/worker/`);
        const data = response.data?.body || [];
        setTrabajadores(data);
        const map = {};
        data.forEach((t) => {
          map[t.id] = t;
        });
        setTrabajadoresMap(map);
      } catch (error) {
        console.error("Error al obtener los trabajadores:", error);
        setTrabajadores([]);
        setTrabajadoresMap({});
      }
    };

    fetchTrabajadores();
  }, []);

  const fetchCompras = async () => {
    try {
      const response = await axios.get(`${apiUrl}/buys/`);
      setCompras(response.data?.body || []);
    } catch (error) {
      console.error("Error al obtener las compras:", error);
      setCompras([]);
    }
  };

  useEffect(() => {
    fetchCompras();
  }, []);

  const columns = React.useMemo(
    () => [
      {
        Header: "Trabajador",
        accessor: (row) => row.beanWorker?.name || "-",
      },
      {
        Header: "División",
        accessor: (row) =>
          (row.beanDivision && row.beanDivision.name) ||
          (divisionMap[row.beanDivision?.id]?.name ?? "-"),
      },
      {
        Header: "Monto",
        accessor: (row) => row.monto ?? "-",
      },
      {
        Header: "Estado",
        accessor: (row) => row.status || "-",
        Cell: ({ row }) => (
          <div className="justify-content-center d-flex">
            <span className="badge" style={getCellStyle(row.original.status)}>
              {row.original.status}
            </span>
          </div>
        ),
      },
      {
        Header: "Validar",
        id: "validar",
        Cell: ({ row }) => (
          <div className="justify-content-center d-flex">
            <Button
              variant="success"
              size="sm"
              onClick={() => handleViewMoreShow(row.original)}
              disabled={
                row.original.status === "Completado" ||
                row.original.status === "Rechazado" ||
                !tablaHabilitada
              }
            >
              <AiFillEdit />
            </Button>
          </div>
        ),
      },
    ],
    [divisionMap, tablaHabilitada]
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageOptions,
    state,
    setGlobalFilter,
  } = useTable(
    {
      columns,
      data: compras,
      initialState: { pageSize: 10 },
    },
    useGlobalFilter,
    usePagination
  );

  const { pageIndex } = state;

  useEffect(() => {
    // keep react-table global filter in sync with our search input
    setGlobalFilter(globalSearch || undefined);
  }, [globalSearch, setGlobalFilter]);

  const getCellStyle = (status) => {
    const base = {
      padding: "4px 10px",
      borderRadius: "20px",
      fontSize: "0.8rem",
      color: "white",
      display: "inline-block",
      minWidth: "80px",
      textAlign: "center",
    };
    switch (status) {
      case "Pendiente":
        return { ...base, backgroundColor: "#7A8719" };
      case "Completado":
        return { ...base, backgroundColor: "#198754" };
      case "Rechazado":
        return { ...base, backgroundColor: "#d9534f" };
      default:
        return { ...base, backgroundColor: "#6c757d" };
    }
  };

  const handleViewMoreClose = () => {
    setShowViewMore(false);
    setViewMoreData(null);
    setImagenUrl("");
    setSelectedStatus("");
  };

  const handleViewMoreShow = async (data) => {
    setViewMoreData(data);
    setSelectedStatus(data.status || "Pendiente");
    setShowViewMore(true);

    try {
      const response = await axios.get(`${apiUrl}/buys/${data.id}/comprobante`, {
        responseType: "blob",
      });
      const blob = new Blob([response.data]);
      const imageUrl = URL.createObjectURL(blob);
      setImagenUrl(imageUrl);
    } catch (error) {
      console.error("Error al obtener la imagen:", error);
      setImagenUrl("");
    }
  };

  const handleReintegroSaldo = async (workerId, amount) => {
    try {
      await axios.put(`${apiUrl}/worker/${workerId}/reintegro`, null, {
        params: { cantidadReintegro: amount },
      });
    } catch (error) {
      console.error("Error al realizar el reintegro de saldo:", error);
      throw error;
    }
  };

  const handleUpdateBuy = async (buyData) => {
    if (!buyData || !buyData.id) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Datos de compra inválidos.",
        confirmButtonColor: "#2D7541",
      });
      return;
    }

    if (selectedStatus !== "Completado" && selectedStatus !== "Rechazado") {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: 'El estado debe ser "Completado" o "Rechazado".',
        confirmButtonColor: "#2D7541",
      });
      return;
    }

    try {
      const updatedBuy = { ...buyData, status: selectedStatus };
      await axios.put(`${apiUrl}/buys/`, updatedBuy);

      if (selectedStatus === "Completado") {
        const workerId = buyData?.beanWorker?.id;
        const amount = parseFloat(buyData?.monto) || 0;
        if (workerId && amount > 0) {
          await handleReintegroSaldo(workerId, amount);
        }
      }

      setTablaHabilitada(false);

      await Swal.fire({
        icon: "success",
        title: "Compra actualizada",
        text: "La compra se ha actualizado correctamente.",
        confirmButtonColor: "#2D7541",
      });

      handleViewMoreClose();
      await fetchCompras();
      setTablaHabilitada(true);
    } catch (error) {
      console.error("Error al actualizar la compra:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un error al actualizar la compra.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const AmpliacionImagen = ({ show, handleClose }) => (
    <Modal show={show} onHide={handleClose} size="xl" centered>
      <Modal.Body className="p-0">
        <img src={imagenUrl} alt="Imagen Ampliada" style={{ width: "100%", height: "auto" }} />
      </Modal.Body>
    </Modal>
  );

  const ImagenClickeable = ({ onOpen }) => {
    const [showAmpliacion, setShowAmpliacion] = useState(false);
    const handleAmpliacionClose = () => setShowAmpliacion(false);
    const handleAmpliacionShow = () => setShowAmpliacion(true);

    return (
      <>
        <div style={{ cursor: imagenUrl ? "pointer" : "default" }} onClick={imagenUrl ? handleAmpliacionShow : undefined}>
          {imagenUrl ? (
            <img src={imagenUrl} alt="Comprobante" style={{ maxWidth: "100%", maxHeight: 200 }} />
          ) : (
            <div style={{ width: "100%", height: 200, border: "1px solid #ced4da", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              Sin comprobante
            </div>
          )}
        </div>

        <AmpliacionImagen show={showAmpliacion} handleClose={handleAmpliacionClose} />
      </>
    );
  };

  return (
    <>
      <div className="container-fluid p-3 my-3">
        <Row className="mb-3 align-items-center">
          <Col xs={12} md={6} className="mb-2 mb-md-0">
            <h5 className="mb-0">Compras</h5>
          </Col>
          <Col xs={12} md={6} className="justify-content-md-end d-flex">
            <Form.Control
              type="text"
              placeholder="Buscar compra..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              style={{ maxWidth: 320 }}
            />
          </Col>
        </Row>
      </div>

      {/* Tabla para escritorio */}
      <div className="container-fluid d-none d-md-block">
        <div className="row">
          <div className="col-12">
            <table {...getTableProps()} className="table table-hover" style={{ width: "100%", marginTop: 10 }}>
              <thead>
                {headerGroups.map((headerGroup) => (
                  <tr key={headerGroup.id} {...headerGroup.getHeaderGroupProps()}>
                    {headerGroup.headers.map((column) => (
                      <th key={column.id} className="text-center" {...column.getHeaderProps()}>
                        {column.render("Header")}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody {...getTableBodyProps()}>
                {page.map((row) => {
                  prepareRow(row);
                  return (
                    <React.Fragment key={row.id}>
                      <tr {...row.getRowProps()}>
                        {row.cells.map((cell) => (
                          <td key={cell.column.id} {...cell.getCellProps()} className="text-center align-middle">
                            {cell.render("Cell")}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td colSpan={5} style={{ borderBottom: "1px solid #e9ecef" }}></td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pageOptions.length > 1 && (
            <div className="justify-content-end col-12 p-3 mt-3 align-items-center d-flex">
              <Button variant="outline-success" onClick={() => previousPage()} disabled={!canPreviousPage} className="me-2" size="sm">
                <HiArrowSmLeft />
              </Button>
              <Button variant="success" onClick={() => nextPage()} disabled={!canNextPage} size="sm">
                <HiArrowSmRight />
              </Button>
              <span style={{ marginLeft: 12 }}>
                Página <strong>{pageIndex + 1} de {pageOptions.length}</strong>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Cards para móviles */}
      <div className="container d-block d-md-none">
        <div className="row">
          {compras.map((compra) => (
            <div className="col-12 mb-3" key={compra.id}>
              <Card>
                <Card.Body>
                  <Card.Title className="justify-content-between align-items-start d-flex">
                    <div>
                      <strong>{compra.beanWorker?.name || "-"}</strong>
                      <div className="text-muted" style={{ fontSize: 12 }}>
                        {compra.beanDivision?.name || divisionMap[compra.beanDivision?.id]?.name || "-"}
                      </div>
                    </div>
                    <div>
                      <span style={getCellStyle(compra.status)}>{compra.status}</span>
                    </div>
                  </Card.Title>

                  <Card.Text className="mt-2">
                    <div><strong>Monto:</strong> {compra.monto}</div>
                    <div className="mt-2 d-flex">
                      <div style={{ width: 120, marginRight: 8 }}>
                        {compra.id === viewMoreData?.id ? (
                          <ImagenClickeable />
                        ) : (
                          <div style={{ width: "100%", height: 70, border: "1px solid #e9ecef", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {compra.comprobante ? "Comprobante" : "Sin comprobante"}
                          </div>
                        )}
                      </div>

                      <div className="align-items-center d-flex">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleViewMoreShow(compra)}
                          disabled={compra.status === "Completado" || compra.status === "Rechazado" || !tablaHabilitada}
                        >
                          <AiFillEdit />
                        </Button>
                      </div>
                    </div>
                  </Card.Text>
                </Card.Body>
              </Card>
            </div>
          ))}

          {pageOptions.length > 1 && (
            <div className="col-12">
              <Row className="mt-2 align-items-center">
                <Col xs={12} className="mb-2 text-center">
                  Página <strong>{pageIndex + 1} de {pageOptions.length}</strong>
                </Col>
                <Col xs={12} className="justify-content-center d-flex">
                  <Button variant="outline-success" onClick={() => previousPage()} disabled={!canPreviousPage} className="me-2" size="sm">
                    <HiArrowSmLeft /> Anterior
                  </Button>
                  <Button variant="success" onClick={() => nextPage()} disabled={!canNextPage} size="sm">
                    Siguiente <HiArrowSmRight />
                  </Button>
                </Col>
              </Row>
            </div>
          )}
        </div>
      </div>

      <Modal show={showViewMore} onHide={handleViewMoreClose} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Revisar compra</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row className="mb-2">
              <Col xs={12}>
                <label className="form-label">Descripción</label>
                <div>{viewMoreData?.descripcion || "-"}</div>
              </Col>
            </Row>

            <Row className="mb-2">
              <Col xs={6}>
                <label className="form-label">Fecha</label>
                <div>{viewMoreData?.fecha || "-"}</div>
              </Col>
              <Col xs={6}>
                <label className="form-label">Monto</label>
                <div>{viewMoreData?.monto ?? "-"}</div>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col xs={12}>
                <label className="form-label">Comprobante</label>
                <div
                  style={{
                    width: "100%",
                    minHeight: 160,
                    border: "1px solid #ced4da",
                    borderRadius: 6,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    overflow: "hidden",
                  }}
                >
                  {imagenUrl ? (
                    <img
                      src={imagenUrl}
                      alt="Comprobante"
                      style={{ maxWidth: "100%", maxHeight: 400, cursor: "pointer" }}
                      onClick={() => {
                        const w = window.open("");
                        w.document.write(`<img src="${imagenUrl}" style="max-width:100%;">`);
                      }}
                    />
                  ) : (
                    <div style={{ padding: 16 }}>No hay comprobante disponible</div>
                  )}
                </div>
              </Col>
            </Row>

            <Row>
              <Col xs={12}>
                <label className="form-label">Estado</label>
                <Form.Select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                  <option value="Pendiente">Pendiente</option>
                  <option value="Completado">Completado</option>
                  <option value="Rechazado">Rechazado</option>
                </Form.Select>
              </Col>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="success"
            onClick={() => handleUpdateBuy(viewMoreData)}
            disabled={!viewMoreData || selectedStatus === "Pendiente"}
          >
            Guardar cambios
          </Button>
          <Button variant="secondary" onClick={handleViewMoreClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ConsultaCompras;
