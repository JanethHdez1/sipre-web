import React, { useEffect, useState } from "react";
import {
  Button,
  Container,
  Modal,
  Row,
  Form,
  Col,
  Card,
} from "react-bootstrap";
import { AiFillEdit } from "react-icons/ai";
import { HiArrowSmRight, HiArrowSmLeft } from "react-icons/hi";
import { FaPlus, FaFileAlt } from "react-icons/fa";
import "bootstrap/dist/css/bootstrap.min.css";
import { useTable, usePagination, useGlobalFilter } from "react-table";
import axios from "axios";
import Swal from "sweetalert2";
import { Formik } from "formik";
import * as Yup from "yup";

const apiUrl = import.meta.env.VITE_API_URL;

const WorkerSchema = (divisionMap, allWorkers) =>
  Yup.object().shape({
    name: Yup.string()
      .required("El nombre es obligatorio")
      .max(50, "Máximo 50 caracteres"),
    lastname: Yup.string()
      .required("Los apellidos son obligatorios")
      .max(50, "Máximo 50 caracteres"),
    email: Yup.string()
      .email("Formato de correo inválido")
      .required("El correo electrónico es obligatorio")
      .max(25, "Máximo 25 caracteres")
      .test(
        "email-unique",
        "El correo ya existe en la base de datos (Admin o Trabajador).",
        async (value) => {
          if (!value) return true;
          return true;
        }
      ),
    telefono: Yup.string()
      .matches(/^[0-9]+$/, "El teléfono debe contener solo números")
      .required("El teléfono es obligatorio")
      .length(10, "El número de teléfono debe ser de 10 dígitos"),
    direccion: Yup.string()
      .required("La dirección es obligatoria")
      .max(80, "Máximo 80 caracteres"),
    nuCuenta: Yup.string()
      .required("El número de cuenta es obligatorio")
      .max(24, "Máximo 24 caracteres"),
    userWorker: Yup.string()
      .required("El usuario es obligatorio")
      .max(25, "Máximo 25 caracteres")
      .test(
        "user-unique",
        "El usuario ya existe en la base de datos.",
        async (value) => {
          return true;
        }
      ),
    password: Yup.string()
      .required("La contraseña es obligatoria")
      .min(8, "Mínimo 8 caracteres")
      .matches(/[A-Z]/, "Debe contener al menos una mayúscula")
      .matches(/[a-z]/, "Debe contener al menos una minúscula")
      .matches(/[0-9]/, "Debe contener al menos un número")
      .matches(/[!@#$%^&*()_+]/, "Debe contener al menos un carácter especial"),
    division: Yup.object().shape({
      id: Yup.string().required("La división es obligatoria").nullable(true),
    }),
    saldo: Yup.number()
      .required("El saldo a asignar es obligatorio")
      .min(0, "El saldo no puede ser negativo")
      .test(
        "saldo-disponible",
        "El saldo asignado supera el saldo disponible de la división.",
        (value, context) => {
          const divisionId = context.parent.division.id;
          const saldoDisponible = divisionMap[divisionId] || 0;
          return value <= saldoDisponible;
        }
      ),
  });

const ConsultaTrabajadores = (props) => {
  const [trabajadores, setTrabajadores] = useState([]);
  const [editTrabajadorId, setEditTrabajadorId] = useState(null);
  const [selectedTrabajador, setSelectedTrabajador] = useState(null);
  const [divisiones, setDivisiones] = useState([]);
  const [divisionMap, setDivisionMap] = useState({});
  const [selectedDivisionSaldo, setSelectedDivisionSaldo] = useState("");
  const [saldoDisponible, setSaldoDisponible] = useState(0);
  const [showSecondModal, setShowSecondModal] = useState(false);
  const [showViewMore, setShowViewMore] = useState(false);
  const [viewMoreData, setViewMoreData] = useState(null);
  const [show, setShow] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [nuevaDivision, setNuevaDivision] = useState({
    idDivision: "",
    saldo: "",
  });

  const handleOpenSecondModal = () => {
    setShowSecondModal(true);
  };

  const handleCloseSecondModal = () => {
    setShowSecondModal(false);
  };

  const actualizarSaldoDivision = async (idDivision, nuevoSaldo) => {
    try {
      const response = await axios.put(
        `${apiUrl}/division/${idDivision}/saldo`,
        null,
        { params: { newSaldo: nuevoSaldo } }
      );
      return response.data;
    } catch (error) {
      console.error("Error al actualizar el saldo de la división:", error);
      throw error;
    }
  };

  useEffect(() => {
    const fetchDivisiones = async () => {
      try {
        const response = await axios.get(`${apiUrl}/division/`);
        setDivisiones(response.data.body);

        const divisionMap = {};
        response.data.body.forEach((division) => {
          divisionMap[division.id] = division.saldo;
        });
        setDivisionMap(divisionMap);
      } catch (error) {
        console.error("Error al obtener las divisiones:", error);
      }
    };

    fetchDivisiones();
  }, []);

  useEffect(() => {
    const fetchTrabajadores = async () => {
      try {
        const response = await axios.get(`${apiUrl}/worker/`);
        setTrabajadores(response.data.body);
      } catch (error) {
        console.error("Error al obtener los trabajadores:", error);
      }
    };

    fetchTrabajadores();
  }, []);

  const initialFormData = {
    name: "",
    lastname: "",
    email: "",
    password: "",
    status: true,
    userWorker: "",
    saldo: 0,
    telefono: "",
    direccion: "",
    division: { id: "", name: "", saldo: 0 },
    nuCuenta: "",
    saldototal: 0,
  };

  const columns = React.useMemo(
    () => [
      {
        Header: "Nombre",
        accessor: "name",
      },
      {
        Header: "División",
        accessor: "division.name",
      },
      {
        Header: "Estado",
        accessor: "status",
        Cell: ({ value, row }) => (
          <div
            className="justify-content-center align-items-center d-flex"
            style={{ height: "100%" }}
          >
            <span
              className="badge"
              style={getCellStyle(
                value ? "Activo" : "Inactivo",
                row.original.status
              )}
            >
              {value ? "Activo" : "Inactivo"}
            </span>
          </div>
        ),
      },
      {
        Header: "Acciones",
        Cell: ({ row }) => (
          <div className="flex-column flex-md-row justify-content-center align-items-center d-flex">
            <Button
              variant="warning"
              size="sm"
              className="mb-1 mb-md-0 me-md-1"
              onClick={() => handleEditShow(row.original.id)}
            >
              <AiFillEdit />
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={() => handleViewMoreShow(row.original)}
            >
              Ver más
            </Button>
          </div>
        ),
      },
      {
        Header: "Estado de cuenta",
        Cell: ({ row }) => (
          <Button
            variant="success"
            size="sm"
            onClick={() => generatePDF(row.original.id)}
          >
            <FaFileAlt />
          </Button>
        ),
      },
    ],
    []
  );

  const generatePDF = async (id) => {
    try {
      const response = await axios.get(
        `${apiUrl}/buys/generatePDFWorker/${id}`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "compras.pdf");
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al generar el PDF:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un error al generar el PDF. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const getCellStyle = (status) => {
    const baseStyle = {
      padding: "8px 15px",
      borderRadius: "25px",
      fontSize: "0.75rem",
      fontWeight: "bold",
      display: "inline-block",
      minWidth: "70px",
      textAlign: "center",
      transition: "all 0.3s ease",
    };

    if (status === "Activo") {
      return {
        ...baseStyle,
        backgroundColor: "rgba(45, 117, 65, 0.15)",
        color: "var(--sipre-text-green)",
      };
    } else {
      return {
        ...baseStyle,
        backgroundColor: "rgba(211, 51, 51, 0.15)",
        color: "#d33",
      };
    }
  };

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
      data: trabajadores,
      initialState: { pageSize: 10 },
    },
    useGlobalFilter,
    usePagination
  );

  const { globalFilter, pageIndex } = state;

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const handleAdd = async (values, { setSubmitting, resetForm }) => {
    try {
      setSubmitting(true);

      const emailExists = await axios.get(
        `${apiUrl}/worker/email/${values.email}`
      );
      if (emailExists.data) {
        throw new Error(
          "Ya existe un trabajador o administrador con el mismo correo electrónico."
        );
      }

      const userWorkerExists = await axios.get(
        `${apiUrl}/worker/userWorker/${values.userWorker}`
      );
      if (userWorkerExists.data) {
        throw new Error(
          "Ya existe un trabajador con el mismo nombre de usuario."
        );
      }

      const saldototal = parseFloat(values.saldo);

      const data = {
        name: values.name,
        lastname: values.lastname,
        email: values.email,
        password: values.password,
        status: values.status ? 1 : 0,
        userWorker: values.userWorker,
        saldo: parseFloat(values.saldo),
        saldototal: saldototal,
        telefono: parseInt(values.telefono),
        direccion: values.direccion,
        idDivision: parseInt(values.division.id),
        nuCuenta: values.nuCuenta,
      };

      const currentDivisionSaldo = divisionMap[values.division.id] || 0;
      const updatedSaldoDisponible =
        currentDivisionSaldo - parseFloat(values.saldo);

      await axios.post(`${apiUrl}/worker/`, data);

      await actualizarSaldoDivision(values.division.id, updatedSaldoDisponible);

      await Swal.fire({
        icon: "success",
        title: "Trabajador agregado",
        text: "El trabajador se agregó correctamente.",
        confirmButtonColor: "#2D7541",
      });

      window.location.reload();
    } catch (error) {
      console.error("Error al agregar el trabajador:", error);

      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.message ||
          "Ocurrió un error al agregar al trabajador. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
    setSubmitting(false);
    setShow(false);
  };

  const handleEditClose = () => {
    setShowEdit(false);
    setEditTrabajadorId(null);
    setSelectedTrabajador(null);
  };

  const handleEditShow = async (id) => {
    try {
      const response = await axios.get(`${apiUrl}/worker/${id}`);
      const trabajador = response.data.body;

      const divisionResponse = await axios.get(
        `${apiUrl}/division/${trabajador.division.id}`
      );
      const division = divisionResponse.data.body;

      setSelectedTrabajador({ ...trabajador, divisionName: division.name });
      setEditTrabajadorId(id);
      setShowEdit(true);
    } catch (error) {
      console.error("Error al obtener el trabajador para editar:", error);
    }
  };

  const handleEditSave = async () => {
    try {
      const updatedTrabajador = {
        id: editTrabajadorId,
        name: selectedTrabajador.name,
        lastname: selectedTrabajador.lastname,
        email: selectedTrabajador.email,
        userWorker: selectedTrabajador.userWorker,
        saldo: selectedTrabajador.saldo,
        telefono: selectedTrabajador.telefono,
        direccion: selectedTrabajador.direccion,
        status: selectedTrabajador.status,
        password: selectedTrabajador.password,
      };

      if (selectedTrabajador.status === false) {
        const result = await Swal.fire({
          title: "¿Estás seguro?",
          text: "Si **desactivas** al trabajador, se ajustará su saldo a cero y se actualizará el saldo de la división correspondiente.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#2D7541",
          cancelButtonColor: "#d33",
          confirmButtonText: "Sí, desactivar trabajador",
          cancelButtonText: "Cancelar",
        });

        if (!result.isConfirmed) {
          return;
        }
      }

      await axios.put(
        `${apiUrl}/worker/${editTrabajadorId}/infoPersonal`,
        updatedTrabajador
      );

      await Swal.fire({
        icon: "success",
        title: "Trabajador modificado",
        text: "El trabajador se modificó correctamente.",
        confirmButtonColor: "#2D7541",
        didClose: () => {
          window.location.reload();
        },
      });
    } catch (error) {
      console.error("Error al modificar el trabajador:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.message ||
          "Ocurrió un error al modificar al trabajador. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
    setShowEdit(false);
  };

  const handleUpdateData = async () => {
    try {
      const trabajadorActual = trabajadores.find(
        (t) => t.id === editTrabajadorId
      );

      if (parseFloat(nuevaDivision.saldo) > selectedDivisionSaldo) {
        throw new Error(
          "El saldo asignado no puede exceder el saldo disponible en la división."
        );
      }

      const updatedTrabajador = {
        ...selectedTrabajador,
        idDivision: parseInt(nuevaDivision.idDivision),
        saldo: nuevaDivision.saldo,
      };

      await axios.put(
        `${apiUrl}/worker/${editTrabajadorId}`,
        updatedTrabajador
      );

      await axios.put(`${apiUrl}/worker/${editTrabajadorId}/division`, null, {
        params: { idNuevaDivision: updatedTrabajador.idDivision },
      });

      const saldoDevuelto = parseFloat(trabajadorActual.saldo);
      const nuevoSaldoDivisionActual =
        divisionMap[trabajadorActual.division.id] + saldoDevuelto;
      await axios.put(
        `${apiUrl}/division/${trabajadorActual.division.id}/saldo`,
        null,
        { params: { newSaldo: nuevoSaldoDivisionActual } }
      );

      const nuevoSaldoDivisionNueva =
        divisionMap[updatedTrabajador.idDivision] -
        parseFloat(updatedTrabajador.saldo);
      await axios.put(
        `${apiUrl}/division/${updatedTrabajador.idDivision}/saldo`,
        null,
        { params: { newSaldo: nuevoSaldoDivisionNueva } }
      );

      await Swal.fire({
        icon: "success",
        title: "Trabajador actualizado",
        text: "El trabajador se actualizó correctamente.",
        confirmButtonColor: "#2D7541",
        didClose: () => {
          window.location.reload();
        },
      });

      handleCloseSecondModal();
    } catch (error) {
      console.error("Error al actualizar el trabajador:", error);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error.message ||
          "Ocurrió un error al actualizar al trabajador. Por favor, inténtalo de nuevo.",
        confirmButtonColor: "#2D7541",
      });
    }
  };

  const handleViewMoreShow = (data) => {
    setViewMoreData(data);
    setShowViewMore(true);
  };

  const handleViewMoreClose = () => {
    setShowViewMore(false);
    setViewMoreData(null);
  };

  const [search, setSearch] = useState(globalFilter || "");

  const filteredTrabajadores = React.useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    if (!q) return trabajadores;
    return trabajadores.filter((t) => {
      const name = String(t.name || "").toLowerCase();
      const divisionName = String(t.division?.name || "").toLowerCase();
      const status = t.status ? "activo" : "inactivo";
      return name.includes(q) || divisionName.includes(q) || status.includes(q);
    });
  }, [trabajadores, search]);

  return (
    <>
      <div className="container-fluid p-3 my-3">
        <Row className="mb-3 align-items-center">
          <Col xs={12} md={4} className="mb-2 mb-md-0 d-grid d-md-block">
            <Button variant="success" onClick={handleShow}>
              Añadir Trabajador <FaPlus />
            </Button>
          </Col>

          <Col xs={12} md={{ span: 5, offset: 3 }}>
            <Form.Group>
              <Form.Control
                type="text"
                placeholder="Buscar trabajador..."
                value={search}
                onChange={(e) => {
                  const v = e.target.value;
                  setSearch(v);
                  setGlobalFilter && setGlobalFilter(v);
                }}
              />
            </Form.Group>
          </Col>
        </Row>
      </div>

      <div className="container-fluid d-none d-md-block">
        <div className="row">
          <div className="col-12">
            <table
              {...getTableProps()}
              className="table table-hover"
              style={{
                borderCollapse: "collapse",
                width: "100%",
                marginTop: "20px",
              }}
            >
              <thead className="thead-light">
                {headerGroups.map((headerGroup) => (
                  <tr
                    key={headerGroup.id}
                    {...headerGroup.getHeaderGroupProps()}
                  >
                    {headerGroup.headers.map((column) => (
                      <th
                        key={column.id}
                        className="text-center"
                        {...column.getHeaderProps()}
                      >
                        {column.render("Header")}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="text-center" {...getTableBodyProps()}>
                {filteredTrabajadores.map((trabajador) => (
                  <tr key={trabajador.id}>
                    <td>{trabajador.name}</td>
                    <td>{trabajador.division?.name}</td>
                    <td>
                      <div
                        className="justify-content-center align-items-center d-flex"
                        style={{ height: "100%" }}
                      >
                        <span
                          className="badge"
                          style={getCellStyle(
                            trabajador.status ? "Activo" : "Inactivo"
                          )}
                        >
                          {trabajador.status ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex-column flex-md-row justify-content-center align-items-center d-flex">
                        <Button
                          variant="warning"
                          size="sm"
                          className="mb-1 mb-md-0 me-md-1"
                          onClick={() => handleEditShow(trabajador.id)}
                        >
                          <AiFillEdit />
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleViewMoreShow(trabajador)}
                        >
                          Ver más
                        </Button>
                      </div>
                    </td>
                    <td>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => generatePDF(trabajador.id)}
                      >
                        <FaFileAlt />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Row className="mt-3 align-items-center">
            <Col
              xs={12}
              md={6}
              className="mb-2 mb-md-0 text-center text-md-start"
            >
              <span>
                Página{" "}
                <strong>
                  {pageIndex + 1} de {pageOptions.length}
                </strong>{" "}
              </span>
            </Col>
            <Col
              xs={12}
              md={6}
              className="justify-content-center justify-content-md-end d-flex"
            >
              <Button
                variant="outline-success"
                onClick={() => previousPage()}
                disabled={!canPreviousPage}
                className="me-2"
                size="sm"
              >
                <HiArrowSmLeft /> Anterior
              </Button>
              <Button
                variant="success"
                onClick={() => nextPage()}
                disabled={!canNextPage}
                size="sm"
              >
                Siguiente <HiArrowSmRight />
              </Button>
            </Col>
          </Row>
        </div>
      </div>

      <div className="container d-block d-md-none">
        <div className="row">
          {filteredTrabajadores.map((trabajador) => (
            <React.Fragment key={trabajador.id}>
              <div className="col-12 mb-3">
                <Card>
                  <Card.Body>
                    <Card.Title className="justify-content-between align-items-center d-flex">
                      <div>
                        <strong>{trabajador.name}</strong>
                        <div className="text-muted">
                          {trabajador.division?.name}
                        </div>
                      </div>
                      <div>
                        <span
                          className="me-2"
                          style={getCellStyle(
                            trabajador.status ? "Activo" : "Inactivo"
                          )}
                        >
                          {trabajador.status ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </Card.Title>
                    <div className="justify-content-between mt-2 d-flex">
                      <div>
                        <Button
                          variant="warning"
                          size="sm"
                          onClick={() => handleEditShow(trabajador.id)}
                          className="me-2"
                        >
                          <AiFillEdit />
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleViewMoreShow(trabajador)}
                          className="me-2"
                        >
                          Ver más
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => generatePDF(trabajador.id)}
                        >
                          <FaFileAlt />
                        </Button>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </div>

              {trabajador.id ===
                filteredTrabajadores[filteredTrabajadores.length - 1]?.id && (
                <div className="col-12">
                  <Row className="mt-3 align-items-center">
                    <Col xs={12} className="mb-2 text-center">
                      <span>
                        Página{" "}
                        <strong>
                          {pageIndex + 1} de {pageOptions.length || 1}
                        </strong>
                      </span>
                    </Col>
                    <Col xs={12} className="justify-content-center d-flex">
                      <Button
                        variant="outline-success"
                        onClick={() => previousPage()}
                        disabled={!canPreviousPage}
                        className="me-2"
                        size="sm"
                      >
                        <HiArrowSmLeft /> Anterior
                      </Button>
                      <Button
                        variant="success"
                        onClick={() => nextPage()}
                        disabled={!canNextPage}
                        size="sm"
                      >
                        Siguiente <HiArrowSmRight />
                      </Button>
                    </Col>
                  </Row>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Formik
        initialValues={initialFormData}
        validationSchema={() => WorkerSchema(divisionMap, trabajadores)}
        onSubmit={handleAdd}
        enableReinitialize
      >
        {({
          handleSubmit,
          handleChange,
          handleBlur,
          values,
          touched,
          errors,
          setFieldValue,
          isSubmitting,
        }) => (
          <Modal
            show={show}
            onHide={handleClose}
            backdrop="static"
            keyboard={false}
          >
            <Modal.Header closeButton>
              <Modal.Title>Añadir Trabajador</Modal.Title>
            </Modal.Header>
            <Form onSubmit={handleSubmit}>
              <Modal.Body>
                <Container>
                  <Row
                    className="mb-3"
                    style={{ borderBottom: "1px solid #ccc" }}
                  >
                    <Col xs={12}>
                      <b>Datos personales:</b>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Nombre:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="name"
                          value={values.name}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.name && errors.name
                              ? "is-invalid"
                              : touched.name
                              ? "is-valid"
                              : ""
                          }
                          maxLength="50"
                        />
                        {touched.name && errors.name && (
                          <div className="invalid-feedback d-block">
                            {errors.name}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Apellidos:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="lastname"
                          value={values.lastname}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.lastname && errors.lastname
                              ? "is-invalid"
                              : touched.lastname
                              ? "is-valid"
                              : ""
                          }
                          maxLength="50"
                        />
                        {touched.lastname && errors.lastname && (
                          <div className="invalid-feedback d-block">
                            {errors.lastname}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Teléfono: (10 dígitos)
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="telefono"
                          value={values.telefono}
                          onChange={(e) => {
                            const re = /^[0-9\b]+$/;
                            if (
                              e.target.value === "" ||
                              re.test(e.target.value)
                            ) {
                              setFieldValue(
                                "telefono",
                                e.target.value.slice(0, 10)
                              );
                            }
                          }}
                          onBlur={handleBlur}
                          className={
                            touched.telefono && errors.telefono
                              ? "is-invalid"
                              : touched.telefono
                              ? "is-valid"
                              : ""
                          }
                          maxLength="10"
                        />
                        {touched.telefono && errors.telefono && (
                          <div className="invalid-feedback d-block">
                            {errors.telefono}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Correo Electrónico:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="email"
                          value={values.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.email && errors.email
                              ? "is-invalid"
                              : touched.email
                              ? "is-valid"
                              : ""
                          }
                          maxLength="25"
                        />
                        {touched.email && errors.email && (
                          <div className="invalid-feedback d-block">
                            {errors.email}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Número de cuenta:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="nuCuenta"
                          value={values.nuCuenta}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.nuCuenta && errors.nuCuenta
                              ? "is-invalid"
                              : touched.nuCuenta
                              ? "is-valid"
                              : ""
                          }
                          maxLength="24"
                        />
                        {touched.nuCuenta && errors.nuCuenta && (
                          <div className="invalid-feedback d-block">
                            {errors.nuCuenta}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Dirección:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="direccion"
                          value={values.direccion}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.direccion && errors.direccion
                              ? "is-invalid"
                              : touched.direccion
                              ? "is-valid"
                              : ""
                          }
                          maxLength="80"
                        />
                        {touched.direccion && errors.direccion && (
                          <div className="invalid-feedback d-block">
                            {errors.direccion}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row
                    className="mt-3 mb-3"
                    style={{ borderBottom: "1px solid #ccc" }}
                  >
                    <Col xs={12}>
                      <b>Credenciales:</b>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Usuario:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="userWorker"
                          value={values.userWorker}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.userWorker && errors.userWorker
                              ? "is-invalid"
                              : touched.userWorker
                              ? "is-valid"
                              : ""
                          }
                          maxLength="25"
                        />
                        {touched.userWorker && errors.userWorker && (
                          <div className="invalid-feedback d-block">
                            {errors.userWorker}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Contraseña:
                        </Form.Label>
                        <Form.Control
                          type="password"
                          name="password"
                          value={values.password}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={
                            touched.password && errors.password
                              ? "is-invalid"
                              : touched.password
                              ? "is-valid"
                              : ""
                          }
                          maxLength="12"
                        />
                        {touched.password && errors.password && (
                          <div className="invalid-feedback d-block">
                            {errors.password}
                          </div>
                        )}
                        <Form.Text className="text-muted">
                          Min 8 chars, Mayús, Minús, Número, Especial.
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row
                    className="mt-3 mb-3"
                    style={{ borderBottom: "1px solid #ccc" }}
                  >
                    <Col xs={12}>
                      <b>Asignación de saldo:</b>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          División:
                        </Form.Label>
                        <Form.Control
                          as="select"
                          name="division.id"
                          value={values.division.id}
                          onChange={(e) => {
                            const selectedDivisionId = e.target.value;
                            const selectedDivision = divisiones.find(
                              (division) =>
                                division.id === parseInt(selectedDivisionId)
                            );
                            setFieldValue("division.id", selectedDivisionId);
                            setFieldValue(
                              "division.name",
                              selectedDivision?.name || ""
                            );
                            setSelectedDivisionSaldo(
                              divisionMap[selectedDivisionId] || 0
                            );
                          }}
                          onBlur={handleBlur}
                          className={
                            touched.division?.id && errors.division?.id
                              ? "is-invalid"
                              : touched.division?.id
                              ? "is-valid"
                              : ""
                          }
                        >
                          <option value="">Selecciona una división</option>
                          {divisiones.map((division) => (
                            <option key={division.id} value={division.id}>
                              {division.name}
                            </option>
                          ))}
                        </Form.Control>
                        {touched.division?.id && errors.division?.id && (
                          <div className="invalid-feedback d-block">
                            {errors.division?.id}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                    <Col xs={12} md={6}>
                      <Form.Group>
                        <Form.Label className="mb-2 fw-semibold">
                          Saldo a asignar:
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="saldo"
                          value={values.saldo}
                          onChange={(e) => {
                            const re = /^[0-9]*\.?[0-9]*$/;
                            if (
                              e.target.value === "" ||
                              re.test(e.target.value)
                            ) {
                              setFieldValue(
                                "saldo",
                                e.target.value.slice(0, 8)
                              );
                            }
                          }}
                          onBlur={handleBlur}
                          className={
                            touched.saldo && errors.saldo
                              ? "is-invalid"
                              : touched.saldo
                              ? "is-valid"
                              : ""
                          }
                          maxLength="8"
                          disabled={!values.division.id}
                        />
                        {touched.saldo && errors.saldo && (
                          <div className="invalid-feedback d-block">
                            {errors.saldo}
                          </div>
                        )}
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col xs={12}>
                      <Form.Label className="mb-0">
                        Saldo disponible de la división:
                      </Form.Label>
                      <p style={{ fontWeight: "bold", color: "var(--bs-body-color)" }}>
                        ${(parseFloat(selectedDivisionSaldo) || 0).toFixed(2)}
                      </p>
                    </Col>
                  </Row>
                </Container>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                  Cerrar
                </Button>
                <Button variant="success" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Creando..." : "Crear"}
                </Button>
              </Modal.Footer>
            </Form>
          </Modal>
        )}
      </Formik>

      <Modal show={showEdit} onHide={handleEditClose}>
        <Modal.Header closeButton>
          <Modal.Title>Modificar Trabajador</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row className="mb-3" style={{ borderBottom: "1px solid #ccc" }}>
              <Col xs={12}>
                <b>Datos personales:</b>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">Nombre:</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="50"
                    value={selectedTrabajador?.name || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        name: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Apellido:
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="50"
                    value={selectedTrabajador?.lastname || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        lastname: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Teléfono: (10 dígitos)
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="10"
                    value={selectedTrabajador?.telefono || ""}
                    onChange={(e) => {
                      const re = /^[0-9\b]+$/;
                      if (e.target.value === "" || re.test(e.target.value)) {
                        setSelectedTrabajador({
                          ...selectedTrabajador,
                          telefono: e.target.value.slice(0, 10),
                        });
                      }
                    }}
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Dirección:
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="80"
                    value={selectedTrabajador?.direccion || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        direccion: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Número de cuenta:
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="24"
                    value={selectedTrabajador?.nuCuenta || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        nuCuenta: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Correo Electrónico:
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="25"
                    value={selectedTrabajador?.email || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        email: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">Estado:</Form.Label>
                  <Form.Control
                    as="select"
                    value={selectedTrabajador?.status ? "Activo" : "Inactivo"}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        status: e.target.value === "Activo",
                      })
                    }
                  >
                    <option>Activo</option>
                    <option>Inactivo</option>
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>
            <Row
              className="mt-3 mb-3"
              style={{ borderBottom: "1px solid #ccc" }}
            >
              <Col xs={12}>
                <b>Credenciales:</b>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">Usuario:</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder=""
                    maxLength="25"
                    value={selectedTrabajador?.userWorker || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        userWorker: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Contraseña:
                  </Form.Label>
                  <Form.Control
                    type="password"
                    placeholder=""
                    maxLength="12"
                    value={selectedTrabajador?.password || ""}
                    onChange={(e) =>
                      setSelectedTrabajador({
                        ...selectedTrabajador,
                        password: e.target.value,
                      })
                    }
                    disabled={selectedTrabajador?.status === false}
                  />
                  <Form.Text className="text-muted">
                    Solo ingrese para cambiar la contraseña.
                  </Form.Text>
                </Form.Group>
              </Col>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer className="justify-content-between d-flex">
          <Button
            variant="info"
            onClick={handleOpenSecondModal}
            disabled={selectedTrabajador?.status === false}
          >
            Cambiar División/Saldo
          </Button>
          <Button variant="success" onClick={handleEditSave}>
            Guardar Cambios
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showSecondModal} onHide={handleCloseSecondModal}>
        <Modal.Header closeButton>
          <Modal.Title>Cambiar División y Saldo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Container>
            <Row className="mb-3">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    División actual:
                  </Form.Label>
                  <p>
                    <strong>
                      {selectedTrabajador?.division.name || "N/A"}
                    </strong>
                  </p>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Seleccionar Nueva División:
                  </Form.Label>
                  <Form.Control
                    as="select"
                    value={nuevaDivision.idDivision}
                    onChange={(e) => {
                      const selectedDivisionId = e.target.value;
                      setNuevaDivision({
                        ...nuevaDivision,
                        idDivision: selectedDivisionId,
                      });
                      setSelectedDivisionSaldo(
                        divisionMap[selectedDivisionId] || 0
                      );
                    }}
                  >
                    <option value="">Selecciona una división</option>
                    {divisiones.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.name}
                      </option>
                    ))}
                  </Form.Control>
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col xs={12}>
                <Form.Group>
                  <Form.Label className="mb-2 fw-semibold">
                    Saldo a asignar en la nueva división:
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ingrese nuevo saldo"
                    maxLength="8"
                    value={nuevaDivision.saldo}
                    onChange={(e) => {
                      const re = /^[0-9]*\.?[0-9]*$/;
                      if (e.target.value === "" || re.test(e.target.value)) {
                        setNuevaDivision({
                          ...nuevaDivision,
                          saldo: e.target.value.slice(0, 8),
                        });
                      }
                    }}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col xs={12}>
                <Form.Label className="mb-0">
                  Saldo disponible en la nueva división:
                </Form.Label>
                <p style={{ fontWeight: "bold", color: "var(--bs-body-color)" }}>
                  ${(parseFloat(selectedDivisionSaldo) || 0).toFixed(2)}
                </p>
              </Col>
            </Row>
          </Container>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseSecondModal}>
            Cancelar
          </Button>
          <Button variant="success" onClick={handleUpdateData}>
            Actualizar
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showViewMore} onHide={handleViewMoreClose}>
        <Modal.Header closeButton>
          <Modal.Title>Detalles del Trabajador</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {viewMoreData && (
            <Container>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Nombre:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.name} {viewMoreData.lastname}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Correo Electrónico:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.email}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Teléfono:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.telefono}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Dirección:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.direccion}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Número de Cuenta:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.nuCuenta}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Usuario:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.userWorker}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>División:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  {viewMoreData.division.name}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Saldo Asignado:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  ${viewMoreData.saldo}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Saldo Total Original:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  ${viewMoreData.saldototal}
                </Col>
              </Row>
              <Row className="mb-2">
                <Col xs={12} sm={6}>
                  <strong>Estado:</strong>
                </Col>
                <Col xs={12} sm={6}>
                  <span
                    className="badge"
                    style={getCellStyle(
                      viewMoreData.status ? "Activo" : "Inactivo"
                    )}
                  >
                    {viewMoreData.status ? "Activo" : "Inactivo"}
                  </span>
                </Col>
              </Row>
            </Container>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleViewMoreClose}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
export default ConsultaTrabajadores;
