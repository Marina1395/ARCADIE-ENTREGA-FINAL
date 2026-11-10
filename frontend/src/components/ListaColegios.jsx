
import { useState, useEffect } from "react";

const API_URL = "http://localhost:3000/entidades";

function ListaColegios({ actualizarLista }) {

    // ===== ESTADOS =====
    const [entidades, setEntidades] = useState([]);
    const [filtroTipo, setFiltroTipo] = useState("todas");
    const [entidadSeleccionada, setEntidadSeleccionada] = useState(null);
    const [busqueda, setBusqueda] = useState("");

    // Ventana de confirmación
    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

    // Evita guardar varias veces
    const [guardandoCambios, setGuardandoCambios] = useState(false);

    // Paginación
    const [paginaActual, setPaginaActual] = useState(1);

    // Mensajes
    const [mensaje, setMensaje] = useState("");
    const [entidadModificadaId, setEntidadModificadaId] = useState(null);
    const [error, setError] = useState("");

    const entidadesPorPagina = 5;


    // ===== OBTENER ENTIDADES =====
    useEffect(() => {

        const obtenerEntidades = async () => {

            try {

                const respuesta = await fetch(API_URL);

                if (!respuesta.ok) {
                    throw new Error("Error al obtener las entidades");
                }

                const datos = await respuesta.json();

                setEntidades(datos);

            } catch (error) {

                console.error(error);
                setError("No se pudieron cargar las entidades");

            }
        };

        obtenerEntidades();

    }, [actualizarLista]);


    // ===== FILTRAR ENTIDADES =====
    const entidadesFiltradas = entidades.filter((entidad) => {

        const coincideTipo =
            filtroTipo === "todas" ||
            entidad.tipo_entidad === filtroTipo;

        const textoBusqueda = busqueda.trim().toLowerCase();

        const coincideBusqueda =
            (entidad.nombre ?? "").toLowerCase().includes(textoBusqueda) ||
            (entidad.email1 ?? "").toLowerCase().includes(textoBusqueda);

        return coincideTipo && coincideBusqueda;

    });


    // ===== PAGINACIÓN =====
    const totalPaginas = Math.ceil(
        entidadesFiltradas.length / entidadesPorPagina
    );

    const indiceUltimo = paginaActual * entidadesPorPagina;
    const indicePrimero = indiceUltimo - entidadesPorPagina;

    const entidadesPagina = entidadesFiltradas.slice(
        indicePrimero,
        indiceUltimo
    );


    // ===== CAMBIAR FILTRO =====
    const cambiarFiltro = (nuevoFiltro) => {

        setFiltroTipo(nuevoFiltro);
        setPaginaActual(1);
        setEntidadSeleccionada(null);
        setMostrarConfirmacion(false);

    };


    // ===== GUARDAR MODIFICACIONES =====
    const guardarCambios = async () => {

        if (!entidadSeleccionada || guardandoCambios) {
            return;
        }

        try {

            setGuardandoCambios(true);
            setError("");
            setMensaje("");

            const respuesta = await fetch(
                `${API_URL}/${entidadSeleccionada.id_entidad}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(entidadSeleccionada)
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.error ||
                    datos.mensaje ||
                    "Error al modificar la entidad"
                );
            }

            // Actualizamos la entidad en la lista
            setEntidades((anteriores) =>
                anteriores.map((entidad) =>
                    entidad.id_entidad === datos.id_entidad
                        ? datos
                        : entidad
                )
            );

            // Cerramos el formulario y la confirmación
            setEntidadSeleccionada(null);
            setMostrarConfirmacion(false);


            // Guardamos el ID de la entidad modificada
            // para mostrar el aviso en su tarjeta
            setEntidadModificadaId(entidadSeleccionada.id_entidad);

        } catch (error) {

            setError(error.message);

            // Conservamos los datos editados para poder corregirlos
            setMostrarConfirmacion(false);

        } finally {

            setGuardandoCambios(false);

        }
    };


    // ===== DESACTIVAR ENTIDAD =====
    const desactivarEntidad = async (entidad) => {

        const confirmar = window.confirm(
            `¿Quieres desactivar "${entidad.nombre}"?`
        );

        if (!confirmar) return;

        try {

            setError("");
            setMensaje("");

            const respuesta = await fetch(
                `${API_URL}/${entidad.id_entidad}/estado`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        estado: false
                    })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.error || "Error al desactivar la entidad"
                );
            }

            setEntidades((anteriores) =>
                anteriores.map((actual) =>
                    actual.id_entidad === datos.id_entidad
                        ? datos
                        : actual
                )
            );

            setMensaje("Entidad desactivada correctamente");

        } catch (error) {

            setError(error.message);

        }
    };


    // ===== REACTIVAR ENTIDAD =====
    const reactivarEntidad = async (entidad) => {

        try {

            setError("");
            setMensaje("");

            const respuesta = await fetch(
                `${API_URL}/${entidad.id_entidad}/estado`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        estado: true
                    })
                }
            );

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                throw new Error(
                    datos.error || "Error al reactivar la entidad"
                );
            }

            setEntidades((anteriores) =>
                anteriores.map((actual) =>
                    actual.id_entidad === datos.id_entidad
                        ? datos
                        : actual
                )
            );

            setMensaje("Entidad reactivada correctamente");

        } catch (error) {

            setError(error.message);

        }
    };


    // ===== EXPORTAR CSV =====
    const exportarCSV = () => {

        const encabezados = [
            "Tipo",
            "Nombre",
            "Dirección",
            "Email 1",
            "Email 2",
            "Email 3",
            "Email 4",
            "Email 5",
            "Teléfono",
            "Otra información",
            "Estado"
        ];

        const filas = entidadesFiltradas.map((entidad) => [
            entidad.tipo_entidad,
            entidad.nombre,
            entidad.direccion,
            entidad.email1,
            entidad.email2 ?? "",
            entidad.email3 ?? "",
            entidad.email4 ?? "",
            entidad.email5 ?? "",
            entidad.telefono ?? "",
            entidad.otra_informacion ?? "",
            entidad.estado ? "Activo" : "Inactivo"
        ]);

        const escaparCSV = (valor) => {

            const texto = String(valor ?? "");

            return `"${texto.replace(/"/g, '""')}"`;

        };

        const contenidoCSV = [encabezados, ...filas]
            .map((fila) => fila.map(escaparCSV).join(";"))
            .join("\r\n");

        const archivo = new Blob(
            ["\uFEFF" + contenidoCSV],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = `entidades_${filtroTipo}.csv`;

        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        URL.revokeObjectURL(url);

    };


    // ===== INTERFAZ =====
    return (

        <div className="lista-container">


            {/* ===== CABECERA LISTA DE ENTIDADES ===== */}
            <div className="lista-cabecera">

                <div className="lista-cabecera-icono">
                    <span>▦</span>
                </div>

                <div className="lista-cabecera-texto">
                    <h2>Lista de entidades</h2>
                    <p>
                        Consulta, gestiona y exporta las entidades registradas.
                    </p>
                </div>

            </div>


            <div className="lista-barra-acciones">

            {/* ===== FILTROS ===== */}
            <div className="filtros-entidades">

                <button
                    className={filtroTipo === "todas" ? "filtro-activo" : ""}
                    onClick={() => cambiarFiltro("todas")}
                >
                    Todas
                </button>

                <button
                    className={filtroTipo === "colegio" ? "filtro-activo" : ""}
                    onClick={() => cambiarFiltro("colegio")}
                >
                    Colegios
                </button>

                <button
                    className={filtroTipo === "empresa" ? "filtro-activo" : ""}
                    onClick={() => cambiarFiltro("empresa")}
                >
                    Empresas
                </button>

            </div>


            {/* ===== EXPORTACIÓN ===== */}
            <button
                onClick={exportarCSV}
                disabled={entidadesFiltradas.length === 0}
            >
                Exportar CSV
            </button>

            </div>


            {/* ===== BUSCADOR DE ENTIDADES ===== */}
            <div className="buscador-entidades">

                <span className="buscador-icono">⌕</span>

                <input
                    type="search"
                    placeholder="Buscar entidad por nombre o correo electrónico..."
                    value={busqueda}
                    onChange={(e) => {
                        setBusqueda(e.target.value);
                        setPaginaActual(1);
                    }}
                />

            </div>


            {/* ===== MENSAJE DE ÉXITO ===== */}
            {mensaje && (

                <div className="aviso-exito" role="status">

                    <span className="aviso-exito-icono">
                        ✓
                    </span>

                    <span>{mensaje}</span>

                    <button
                        type="button"
                        aria-label="Cerrar mensaje"
                        onClick={() => setMensaje("")}
                    >
                        ×
                    </button>

                </div>

            )}


            {/* ===== MENSAJE DE ERROR ===== */}
            {error && (
                <p className="mensaje-error" role="alert">
                    {error}
                </p>
            )}


            {/* ===== LISTADO ===== */}
            {entidadesFiltradas.length === 0 && (

                <p>
                    No hay entidades registradas en esta categoría.
                </p>

            )}


            {entidadesPagina.map((entidad) => (

                <div
                    className="colegio-card"
                    key={entidad.id_entidad}
                >

                    <h3>{entidad.nombre}</h3>

                    {/* ===== MENSAJE DE MODIFICACIÓN CORRECTA ===== */}
                    {entidadModificadaId === entidad.id_entidad && (

                        <div className="aviso-exito" role="status">

                            <span className="aviso-exito-icono">
                                ✓
                            </span>

                            <span>
                                ¡Entidad modificada con éxito!
                            </span>

                            <button
                                type="button"
                                aria-label="Cerrar mensaje"
                                onClick={() => setEntidadModificadaId(null)}
                            >
                                ×

                            </button>

                        </div>

                    )}

                    <p>
                        <strong>Tipo:</strong>{" "}
                        {entidad.tipo_entidad === "colegio"
                            ? "Colegio"
                            : "Empresa"}
                    </p>

                    <p
                        className={
                            entidad.estado
                                ? "estado-activo"
                                : "estado-inactivo"
                        }
                    >
                        {entidad.estado ? "Activo" : "Inactivo"}
                    </p>

                    <p>{entidad.direccion}</p>
                    <p>{entidad.email1}</p>


                    {/* ===== BOTÓN MODIFICAR ===== */}
                    <button
                        className="btn-modificar"
                        onClick={() => {
                            setEntidadSeleccionada({ ...entidad });
                            setMostrarConfirmacion(false);
                            setError("");
                            setMensaje("");
                        }}
                    >
                        Modificar
                    </button>


                    {/* ===== DESACTIVAR / REACTIVAR ===== */}
                    {entidad.estado ? (

                        <button
                            className="btn-eliminar"
                            onClick={() => desactivarEntidad(entidad)}
                        >
                            Desactivar
                        </button>

                    ) : (

                        <button
                            className="btn-modificar"
                            onClick={() => reactivarEntidad(entidad)}
                        >
                            Reactivar
                        </button>

                    )}


                    {/* ===== FORMULARIO DE EDICIÓN ===== */}
                    {entidadSeleccionada?.id_entidad === entidad.id_entidad && (

                        <div className="editar-colegio">

                            <label>Nombre:</label>

                            <input
                                type="text"
                                value={entidadSeleccionada.nombre ?? ""}
                                onChange={(e) =>
                                    setEntidadSeleccionada({
                                        ...entidadSeleccionada,
                                        nombre: e.target.value
                                    })
                                }
                            />


                            <label>Dirección:</label>

                            <input
                                type="text"
                                value={entidadSeleccionada.direccion ?? ""}
                                onChange={(e) =>
                                    setEntidadSeleccionada({
                                        ...entidadSeleccionada,
                                        direccion: e.target.value
                                    })
                                }
                            />


                            {/* ===== EMAILS ===== */}
                            {["email1", "email2", "email3", "email4", "email5"].map(
                                (campo, indice) => (

                                    <div key={campo}>

                                        <label>Email {indice + 1}:</label>

                                        <input
                                            type="email"
                                            value={entidadSeleccionada[campo] ?? ""}
                                            onChange={(e) =>
                                                setEntidadSeleccionada({
                                                    ...entidadSeleccionada,
                                                    [campo]: e.target.value
                                                })
                                            }
                                        />

                                    </div>

                                )
                            )}


                            <label>Teléfono:</label>

                            <input
                                type="tel"
                                value={entidadSeleccionada.telefono ?? ""}
                                onChange={(e) =>
                                    setEntidadSeleccionada({
                                        ...entidadSeleccionada,
                                        telefono: e.target.value
                                    })
                                }
                            />


                            <label>Otra información:</label>

                            <input
                                type="text"
                                value={entidadSeleccionada.otra_informacion ?? ""}
                                onChange={(e) =>
                                    setEntidadSeleccionada({
                                        ...entidadSeleccionada,
                                        otra_informacion: e.target.value
                                    })
                                }
                            />


                            <label>Estado:</label>

                            <select
                                value={String(entidadSeleccionada.estado)}
                                onChange={(e) =>
                                    setEntidadSeleccionada({
                                        ...entidadSeleccionada,
                                        estado: e.target.value === "true"
                                    })
                                }
                            >
                                <option value="true">Activo</option>
                                <option value="false">Inactivo</option>
                            </select>


                            {/* ===== ABRIR CONFIRMACIÓN ===== */}
                            <button
                                type="button"
                                onClick={() => setMostrarConfirmacion(true)}
                            >
                                Guardar cambios
                            </button>


                            {/* ===== CANCELAR EDICIÓN ===== */}
                            <button
                                type="button"
                                onClick={() => {
                                    setEntidadSeleccionada(null);
                                    setMostrarConfirmacion(false);
                                }}
                            >
                                Cancelar
                            </button>

                        </div>

                    )}

                </div>

            ))}


            {/* ===== PAGINACIÓN ===== */}
            {totalPaginas > 1 && (

                <div className="paginacion">

                    <button
                        disabled={paginaActual === 1}
                        onClick={() => setPaginaActual(paginaActual - 1)}
                    >
                        Anterior
                    </button>

                    <span>
                        Página {paginaActual} de {totalPaginas}
                    </span>

                    <button
                        disabled={paginaActual === totalPaginas}
                        onClick={() => setPaginaActual(paginaActual + 1)}
                    >
                        Siguiente
                    </button>

                </div>

            )}


            {/* ===== VENTANA DE CONFIRMACIÓN ===== */}
            {mostrarConfirmacion && entidadSeleccionada && (

                <div
                    className="modal-fondo"
                    onClick={() => {
                        if (!guardandoCambios) {
                            setMostrarConfirmacion(false);
                        }
                    }}
                >

                    <div
                        className="modal-confirmacion"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-confirmacion"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="modal-icono">
                            ✎
                        </div>

                        <h3 id="titulo-confirmacion">
                            ¿Modificar entidad?
                        </h3>

                        <p>
                            ¿Estás seguro de que deseas modificar esta entidad?
                        </p>

                        <p className="modal-nombre">
                            {entidadSeleccionada.nombre}
                        </p>

                        <p>
                            Los cambios realizados se guardarán
                            en la base de datos.
                        </p>


                        {/* ===== OPCIONES DEL USUARIO ===== */}
                        <div className="modal-botones">

                            <button
                                type="button"
                                className="modal-cancelar"
                                disabled={guardandoCambios}
                                onClick={() =>
                                    setMostrarConfirmacion(false)
                                }
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                className="modal-aceptar"
                                disabled={guardandoCambios}
                                onClick={guardarCambios}
                            >
                                {guardandoCambios
                                    ? "Guardando..."
                                    : "Sí, modificar entidad"}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );
}

export default ListaColegios;
