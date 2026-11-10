
import { useEffect, useRef, useState } from "react";

// ==========================================
// EDITOR VISUAL Y EDITOR HTML
// ==========================================

function EditorVisual({ valor, onChange }) {
    const editorRef = useRef(null);
    const [modoEditor, setModoEditor] = useState("visual");

    const esDocumentoCompleto =
        /<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>]/i.test(valor || "");

    useEffect(() => {
        if (!editorRef.current || esDocumentoCompleto) return;

        if (editorRef.current.innerHTML !== (valor || "")) {
            editorRef.current.innerHTML = valor || "";
        }
    }, [valor, modoEditor, esDocumentoCompleto]);

    const actualizar = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const aplicarFormato = (comando, argumento) => {
        if (!editorRef.current) return;

        editorRef.current.focus();
        document.execCommand(comando, false, argumento);
        actualizar();
    };

    const insertarEnlace = () => {
        const url = window.prompt(
            "Introduce la dirección del enlace (https://...):"
        );

        if (!url) return;

        if (!/^https:\/\/\S+$/i.test(url.trim())) {
            window.alert("Introduce un enlace que empiece por https://");
            return;
        }

        aplicarFormato("createLink", url.trim());
    };

    const estiloBoton = {
        padding: "7px 11px",
        border: "1px solid #b8c1c3",
        borderRadius: "5px",
        cursor: "pointer",
        backgroundColor: "#ffffff",
        color: "#202c35",
        fontSize: "13px",
        fontWeight: "500",
        width: "auto",
        minWidth: "35px",
        height: "auto"
    };

    const estiloActivo = (modo) => ({
        ...estiloBoton,
        backgroundColor: modoEditor === modo ? "#3f806b" : "#ffffff",
        color: modoEditor === modo ? "#ffffff" : "#293a3a"
    });

    return (
        <div>
            {/* SELECCIONAR MODO */}
            <div
                style={{
                    display: "flex",
                    gap: "10px",
                    marginBottom: "15px",
                    flexWrap: "wrap"
                }}
            >
                <button
                    type="button"
                    onClick={() => setModoEditor("visual")}
                    style={estiloActivo("visual")}
                >
                    Editor visual
                </button>

                <button
                    type="button"
                    onClick={() => setModoEditor("html")}
                    style={estiloActivo("html")}
                >
                    Código HTML
                </button>
            </div>

            {/* EDITOR HTML */}
            {modoEditor === "html" && (
                <div>
                    <textarea
                        value={valor || ""}
                        onChange={(e) => onChange(e.target.value)}
                        aria-label="Código HTML del correo"
                        placeholder="Pega aquí el código HTML..."
                        spellCheck={false}
                        style={{
                            width: "100%",
                            minHeight: "300px",
                            padding: "15px",
                            marginBottom: "15px",
                            boxSizing: "border-box",
                            border: "1px solid #c8d0d0",
                            borderRadius: "8px",
                            backgroundColor: "#f8faf9",
                            color: "#293a3a",
                            fontFamily: "Consolas, monospace",
                            fontSize: "14px",
                            lineHeight: 1.6,
                            resize: "vertical"
                        }}
                    />

                    <small>
                        Escribe o pega código HTML directamente.
                    </small>
                </div>
            )}

            {/* EDITOR VISUAL */}
            <div
                style={{
                    display: modoEditor === "visual" ? "block" : "none"
                }}
            >
                {esDocumentoCompleto ? (
                    <div>
                        <p>
                            Esta plantilla contiene un documento HTML
                            completo. Puedes visualizarlo aquí y
                            modificarlo desde Código HTML.
                        </p>

                        {modoEditor === "visual" && (
                            <iframe
                                title="Vista visual del HTML"
                                srcDoc={valor || ""}
                                sandbox=""
                                style={{
                                    width: "100%",
                                    height: "400px",
                                    border: "1px solid #c8d0d0",
                                    borderRadius: "7px",
                                    backgroundColor: "#ffffff"
                                }}
                            />
                        )}
                    </div>
                ) : (
                    <div>
                        {/* HERRAMIENTAS */}
                        <div
                            role="toolbar"
                            aria-label="Formato del mensaje"
                            style={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: "6px",
                                marginBottom: "8px"
                            }}
                        >
                            <button
                                type="button"
                                style={estiloBoton}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => aplicarFormato("bold")}
                                title="Negrita"
                            >
                                <strong>N</strong>
                            </button>

                            <button
                                type="button"
                                style={estiloBoton}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => aplicarFormato("italic")}
                                title="Cursiva"
                            >
                                <em>C</em>
                            </button>

                            <button
                                type="button"
                                style={estiloBoton}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() =>
                                    aplicarFormato("insertUnorderedList")
                                }
                            >
                                Lista
                            </button>

                            <button
                                type="button"
                                style={estiloBoton}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() =>
                                    aplicarFormato("insertOrderedList")
                                }
                            >
                                Lista numerada
                            </button>

                            <button
                                type="button"
                                style={estiloBoton}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={insertarEnlace}
                            >
                                Enlace
                            </button>
                        </div>

                        {/* CONTENIDO EDITABLE */}
                        <div
                            ref={editorRef}
                            contentEditable
                            role="textbox"
                            aria-label="Contenido del correo"
                            aria-multiline="true"
                            suppressContentEditableWarning
                            onInput={actualizar}
                            style={{
                                minHeight: "150px",
                                padding: "14px",
                                border: "1px solid #c8d0d0",
                                borderRadius: "7px",
                                backgroundColor: "#ffffff",
                                color: "#202c35",
                                fontFamily: "Arial, sans-serif",
                                fontSize: "14px",
                                lineHeight: 1.6,
                                overflowWrap: "anywhere"
                            }}
                        />

                        <small>
                            Escribe normalmente. El formato HTML
                            se genera automáticamente.
                        </small>
                    </div>
                )}
            </div>
        </div>
    );
}

// ==========================================
// GESTIÓN DE EMAILS Y CAMPAÑAS
// SOLO VISTAS PREVIAS
// ==========================================

function GestionEmails() {
    // FORMULARIO
    const [nombre, setNombre] = useState("");
    const [asunto, setAsunto] = useState("");
    const [cuerpo, setCuerpo] = useState("");

    const [emails, setEmails] = useState([]);
    const [emailEditando, setEmailEditando] = useState(null);

    // CAMPAÑAS
    const [campanas, setCampanas] = useState([]);
    const [idCampanaSeleccionada, setIdCampanaSeleccionada] =
        useState("");
    const [tipoDestinatario, setTipoDestinatario] =
        useState("todos");

    // HISTORIAL
    const [historialCampana, setHistorialCampana] = useState([]);
    const [cargandoHistorial, setCargandoHistorial] = useState(false);
    const [errorHistorial, setErrorHistorial] = useState("");

    // VISTA PREVIA
    const [vistaPrevia, setVistaPrevia] = useState(null);

    const [
        destinatariosSeleccionados,
        setDestinatariosSeleccionados
    ] = useState([]);

    const [
        plantillaPrevisualizada,
        setPlantillaPrevisualizada
    ] = useState(null);

    const [procesando, setProcesando] = useState(false);
    const [mensajeEnvio, setMensajeEnvio] = useState("");
    const [mostrarConfirmacion, setMostrarConfirmacion] =
        useState(false);

    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState("");

    // ==========================================
    // LEER RESPUESTAS DEL BACKEND
    // ==========================================

    const leerRespuesta = async (respuesta, mensaje) => {
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.error || mensaje);
        }

        if (datos == null) {
            throw new Error(
                "El servidor ha devuelto una respuesta no válida"
            );
        }

        return datos;
    };

    // ==========================================
    // OBTENER PLANTILLAS
    // ==========================================

    const obtenerEmails = async () => {
        const respuesta = await fetch("/api/emails");

        const datos = await leerRespuesta(
            respuesta,
            "No se pudieron obtener las plantillas."
        );

        setEmails(datos);
    };

    // ==========================================
    // OBTENER CAMPAÑAS
    // ==========================================

    const obtenerCampanas = async () => {
        const respuesta = await fetch("/api/campanas/campanas");

        const datos = await leerRespuesta(
            respuesta,
            "No se pudieron obtener las campañas."
        );

        setCampanas(datos);
    };

    // ==========================================
    // OBTENER HISTORIAL
    // ==========================================

    const obtenerHistorialCampana = async (idCampana) => {
        setCargandoHistorial(true);
        setErrorHistorial("");

        try {
            const respuesta = await fetch(
                `/api/campana-envios/${idCampana}/historial`
            );

            const datos = await leerRespuesta(
                respuesta,
                "No se pudo obtener el historial de la campaña"
            );

            setHistorialCampana(
                Array.isArray(datos.historial)
                    ? datos.historial
                    : []
            );
        } catch (error) {
            console.error(error);
            setErrorHistorial(error.message);
            setHistorialCampana([]);
        } finally {
            setCargandoHistorial(false);
        }
    };

    // ==========================================
    // CARGAR HISTORIAL AL CAMBIAR CAMPAÑA
    // ==========================================

    useEffect(() => {
        if (idCampanaSeleccionada) {
            obtenerHistorialCampana(idCampanaSeleccionada);
        } else {
            setHistorialCampana([]);
            setErrorHistorial("");
        }
    }, [idCampanaSeleccionada]);

    // ==========================================
    // CARGAR DATOS INICIALES
    // ==========================================

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                await Promise.all([
                    obtenerEmails(),
                    obtenerCampanas()
                ]);
            } catch (error) {
                console.error(error);
                setErrorCarga(error.message);
            } finally {
                setCargando(false);
            }
        };

        cargarDatos();
    }, []);

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    const limpiarFormulario = () => {
        setNombre("");
        setAsunto("");
        setCuerpo("");
        setEmailEditando(null);
    };

    // ==========================================
    // LIMPIAR VISTA PREVIA
    // ==========================================

    const limpiarVistaPrevia = () => {
        setVistaPrevia(null);
        setPlantillaPrevisualizada(null);
        setDestinatariosSeleccionados([]);
        setMostrarConfirmacion(false);
        setMensajeEnvio("");
    };

    // ==========================================
    // CREAR O MODIFICAR PLANTILLA
    // ==========================================

    const guardarEmail = async (evento) => {
        evento.preventDefault();

        const contenidoTexto = cuerpo
            .replace(/<[^>]*>/g, "")
            .trim();

        if (!contenidoTexto && !/<img\b/i.test(cuerpo)) {
            alert("Escribe el contenido del correo.");
            return;
        }

        setProcesando(true);

        try {
            const editando = emailEditando !== null;

            const url = editando
                ? `/api/emails/${emailEditando}`
                : "/api/emails";

            const respuesta = await fetch(url, {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nombre,
                    asunto_plantilla: asunto,
                    cuerpo_html_plantilla: cuerpo,
                    ...(
                        !editando
                            ? {
                                activo: true,
                                usuario_creacion: "Marina"
                            }
                            : {}
                    )
                })
            });

            await leerRespuesta(
                respuesta,
                "No se pudo guardar la plantilla."
            );

            limpiarFormulario();
            limpiarVistaPrevia();

            await obtenerEmails();

            alert(
                editando
                    ? "Plantilla modificada correctamente."
                    : "Plantilla creada correctamente."
            );
        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setProcesando(false);
        }
    };

    // ==========================================
    // PREPARAR EDICIÓN
    // ==========================================

    const prepararEdicion = (email) => {
        setEmailEditando(email.id_email);
        setNombre(email.nombre);
        setAsunto(email.asunto_plantilla);
        setCuerpo(email.cuerpo_html_plantilla);

        limpiarVistaPrevia();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // ==========================================
    // ACTIVAR O DESACTIVAR PLANTILLA
    // ==========================================

    const cambiarEstadoEmail = async (email) => {
        setProcesando(true);

        try {
            const respuesta = await fetch(
                `/api/emails/${email.id_email}/estado`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        activo: !email.activo
                    })
                }
            );

            await leerRespuesta(
                respuesta,
                "No se pudo cambiar el estado."
            );

            limpiarVistaPrevia();
            await obtenerEmails();
        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setProcesando(false);
        }
    };

    // ==========================================
    // SOLICITAR VISTA PREVIA SIN ENVIAR
    // ==========================================

    const solicitarVistaPrevia = async (email, ids = null) => {
        setProcesando(true);

        try {
            const respuesta = await fetch(
                `/api/emails/${email.id_email}/enviar`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        tipo_entidad: tipoDestinatario,
                        confirmar_envio: false,
                        id_campana: Number(idCampanaSeleccionada),
                        ...(
                            ids !== null
                                ? { ids_destinatarios: ids }
                                : {}
                        )
                    })
                }
            );

            const datos = await leerRespuesta(
                respuesta,
                "No se pudo preparar la vista previa."
            );

            setVistaPrevia(datos);
            setPlantillaPrevisualizada(email);
        } catch (error) {
            alert(
                "No se ha podido preparar la vista previa.\n\n" +
                "Motivo: " + error.message
            );
        } finally {
            setProcesando(false);
        }
    };

    // ==========================================
    // PREPARAR VISTA PREVIA
    // ==========================================

    const prepararVistaPrevia = (email) => {
        if (!idCampanaSeleccionada) {
            alert("Primero debes seleccionar una campaña.");
            return;
        }

        if (!email.activo) {
            alert("La plantilla está desactivada.");
            return;
        }

        if (
            vistaPrevia &&
            Number(plantillaPrevisualizada?.id_email) ===
                Number(email.id_email)
        ) {
            limpiarVistaPrevia();
            return;
        }

        limpiarVistaPrevia();
        solicitarVistaPrevia(email);
    };

    // ==========================================
    // APLICAR SELECCIÓN MANUAL
    // ==========================================

    const aplicarSeleccionDestinatarios = () => {
        if (destinatariosSeleccionados.length === 0) {
            alert("Selecciona al menos un destinatario.");
            return;
        }

        if (!plantillaPrevisualizada || procesando) {
            return;
        }

        solicitarVistaPrevia(
            plantillaPrevisualizada,
            destinatariosSeleccionados
        );
    };

    // ==========================================
    // CAMPAÑA SELECCIONADA
    // ==========================================

    const campanaActual = campanas.find(
        (campana) =>
            Number(campana.id_campana) ===
            Number(idCampanaSeleccionada)
    );

    // ==========================================
    // OBTENER DIRECCIONES
    // ==========================================

    const obtenerDirecciones = (destinatario) => {
        if (Array.isArray(destinatario.destinatarios)) {
            return destinatario.destinatarios;
        }

        return [
            destinatario.destinatario,
            destinatario.email2
        ].filter(Boolean);
    };

    // ==========================================
    // INTERFAZ REACT
    // ==========================================

    return (
        <div className="gestion-emails">

            {/* ===== CABECERA GESTIÓN DE EMAILS ===== */}
            <div className="lista-cabecera">
                <div className="lista-cabecera-icono">
                    <span>✉</span>
                </div>

                <div className="lista-cabecera-texto">
                    <h2>Gestión de emails</h2>
                    <p>
                        Crea y administra tus plantillas de correo electrónico.
                    </p>
                </div>
            </div>

            {/* FORMULARIO DE PLANTILLAS */}
            <form
                className="formulario-email"
                onSubmit={guardarEmail}
            >
                <label htmlFor="nombrePlantilla">
                    Nombre
                </label>

                <input
                    id="nombrePlantilla"
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />

                <label htmlFor="asuntoPlantilla">
                    Asunto
                </label>

                <input
                    id="asuntoPlantilla"
                    type="text"
                    value={asunto}
                    onChange={(e) => setAsunto(e.target.value)}
                    required
                />

                <label>
                    Contenido del correo
                </label>

                <EditorVisual
                    valor={cuerpo}
                    onChange={setCuerpo}
                />

                <button
                    type="submit"
                    disabled={procesando}
                >
                    {emailEditando !== null
                        ? "Modificar email"
                        : "Crear email"}
                </button>

                {emailEditando !== null && (
                    <button
                        type="button"
                        onClick={limpiarFormulario}
                    >
                        Cancelar
                    </button>
                )}
            </form>

            {/* ===== SELECCIÓN DE CAMPAÑA Y DESTINATARIOS ===== */}
            <section className="panel-seleccion-campana">

                <h3>Seleccionar campaña</h3>

                {/* SELECCIONAR CAMPAÑA */}
                <div className="selector-destinatarios">
                    <label htmlFor="campanaSeleccionada">
                        Campaña:
                    </label>

                    <select
                        id="campanaSeleccionada"
                        value={idCampanaSeleccionada}
                        disabled={procesando || cargando}
                        onChange={(e) => {
                            setIdCampanaSeleccionada(e.target.value);
                            limpiarVistaPrevia();
                        }}
                    >
                        <option value="">
                            Selecciona una campaña
                        </option>

                        {campanas.map((campana) => (
                            <option
                                key={campana.id_campana}
                                value={campana.id_campana}
                            >
                                {campana.nombre ||
                                    `Campaña ${campana.id_campana}`}
                            </option>
                        ))}
                    </select>
                </div>

                {/* TIPO DE DESTINATARIOS */}
                <div className="selector-destinatarios">
                    <label htmlFor="tipoDestinatario">
                        Tipo de destinatarios:
                    </label>

                    <select
                        id="tipoDestinatario"
                        value={tipoDestinatario}
                        disabled={procesando}
                        onChange={(e) => {
                            setTipoDestinatario(e.target.value);
                            limpiarVistaPrevia();
                        }}
                    >
                        <option value="todos">
                            Todas las entidades de la campaña
                        </option>

                        <option value="colegio">
                            Solo colegios
                        </option>

                        <option value="empresa">
                            Solo empresas
                        </option>
                    </select>
                </div>

            </section>

            {/* ==========================================
                INFORMACIÓN DE CAMPAÑA
            ========================================== */}

            {campanaActual && (
                <div className="informacion-campana">
                    <h4>Campaña seleccionada</h4>

                    <p>
                        <strong>Nombre: </strong>
                        {campanaActual.nombre ||
                            `Campaña ${campanaActual.id_campana}`}
                    </p>

                    <p>
                        <strong>ID: </strong>
                        {campanaActual.id_campana}
                    </p>
                </div>
            )}

            {/* ==========================================
                HISTORIAL DE CAMPAÑA
            ========================================== */}

            {idCampanaSeleccionada && (
                <div className="informacion-campana">
                    <h4>Historial de la campaña</h4>

                    {cargandoHistorial && (
                        <p>Cargando historial...</p>
                    )}

                    {errorHistorial && (
                        <p role="alert">
                            {errorHistorial}
                        </p>
                    )}

                    {!cargandoHistorial &&
                        !errorHistorial &&
                        historialCampana.length === 0 && (
                            <p>
                                Esta campaña todavía no tiene
                                envíos registrados.
                            </p>
                        )}

                    {!cargandoHistorial &&
                        !errorHistorial &&
                        historialCampana.length > 0 && (
                            <div>
                                <p>
                                    Total de registros:{" "}
                                    {historialCampana.length}
                                </p>

                                <ul>
                                    {historialCampana.map((registro) => (
                                        <li
                                            key={registro.id_campana_envio}
                                        >
                                            <p>
                                                <strong>Correo: </strong>
                                                {registro.email_destino}
                                            </p>

                                            <p>
                                                <strong>Estado: </strong>
                                                {registro.estado}
                                            </p>

                                            <p>
                                                <strong>
                                                    Fecha de registro:{" "}
                                                </strong>
                                                {registro.fecha_registro
                                                    ? new Date(
                                                        registro.fecha_registro
                                                    ).toLocaleString("es-ES")
                                                    : "Sin fecha"}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                </div>
            )}

            {/* ==========================================
                LISTADO DE PLANTILLAS
            ========================================== */}

            <h3>Emails creados</h3>

            {cargando && (
                <p>Cargando plantillas y campañas...</p>
            )}

            {errorCarga && (
                <p role="alert">
                    {errorCarga}
                </p>
            )}

            {!cargando && emails.length === 0 && (
                <p>No hay plantillas creadas.</p>
            )}

            {emails.map((email) => {
                const abierta =
                    vistaPrevia &&
                    Number(plantillaPrevisualizada?.id_email) ===
                        Number(email.id_email);

                return (
                    <div
                        key={email.id_email}
                        className="email-card"
                    >
                        <strong>{email.nombre}</strong>

                        <p>
                            {email.asunto_plantilla}
                        </p>

                        <p>
                            Estado:{" "}
                            {email.activo
                                ? "Activa"
                                : "Desactivada"}
                        </p>

                        {/* BOTONES DE PLANTILLA */}
                        <div className="botones-email">
                            <button
                                type="button"
                                className="btn-email"
                                disabled={procesando}
                                onClick={() =>
                                    prepararEdicion(email)
                                }
                            >
                                Editar
                            </button>

                            <button
                                type="button"
                                className="btn-email"
                                disabled={procesando}
                                onClick={() =>
                                    cambiarEstadoEmail(email)
                                }
                            >
                                {email.activo
                                    ? "Desactivar"
                                    : "Activar"}
                            </button>

                            <button
                                type="button"
                                className="btn-email"
                                disabled={
                                    !email.activo ||
                                    !idCampanaSeleccionada ||
                                    procesando
                                }
                                onClick={() =>
                                    prepararVistaPrevia(email)
                                }
                            >
                                {procesando
                                    ? "Procesando..."
                                    : abierta
                                        ? "Cerrar vista previa"
                                        : "Vista previa del email"}
                            </button>
                        </div>

                        {/* ==========================================
                            VISTA PREVIA
                        ========================================== */}

                        {abierta && (
                            <div className="vista-previa-email">

                                <h3>
                                    Vista previa de {email.nombre}
                                </h3>

                                <div className="contenido-vista-previa">

                                    <p>
                                        <strong>Campaña: </strong>
                                        {campanaActual?.nombre ||
                                            `Campaña ${vistaPrevia.id_campana}`}
                                    </p>

                                    <p>
                                        <strong>
                                            Entidades preparadas:{" "}
                                        </strong>
                                        {vistaPrevia.cantidad}
                                    </p>

                                    <p>
                                        <strong>
                                            Direcciones preparadas:{" "}
                                        </strong>
                                        {vistaPrevia.totalDirecciones}
                                    </p>

                                    <p>
                                        <strong>
                                            Direcciones aptas:{" "}
                                        </strong>
                                        {vistaPrevia.cantidadAptos}
                                    </p>

                                    <p>
                                        <strong>
                                            Destinatarios seleccionados:{" "}
                                        </strong>
                                        {destinatariosSeleccionados.length}
                                    </p>

                                    <p>
                                        <strong>
                                            Direcciones con errores:{" "}
                                        </strong>
                                        {vistaPrevia.cantidadErrores ?? 0}
                                    </p>

                                    {/* ERRORES DE VALIDACIÓN */}
                                    {(vistaPrevia.erroresValidacion?.length ?? 0) > 0 && (
                                        <details>
                                            <summary>
                                                Ver entidades y motivos
                                                de los errores
                                            </summary>

                                            <ul>
                                                {vistaPrevia.erroresValidacion.map(
                                                    (error, indice) => (
                                                        <li
                                                            key={`${error.id_entidad}-${indice}`}
                                                        >
                                                            <strong>
                                                                {error.nombre}
                                                            </strong>

                                                            {" — "}

                                                            {error.email ||
                                                                "Sin dirección"}

                                                            {" — "}

                                                            {error.motivo}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        </details>
                                    )}

                                    {/* RESUMEN DE VALIDACIÓN */}
                                    {vistaPrevia.resumenValidacion && (
                                        <details>
                                            <summary>
                                                Ver resumen de validación automática
                                            </summary>

                                            <p>
                                                <strong>
                                                    Entidades revisadas:{" "}
                                                </strong>
                                                {
                                                    vistaPrevia.resumenValidacion
                                                        .entidadesRevisadas
                                                }
                                            </p>

                                            <p>
                                                <strong>
                                                    Entidades con errores:{" "}
                                                </strong>
                                                {
                                                    vistaPrevia.resumenValidacion
                                                        .entidadesConErrores
                                                }
                                            </p>

                                            <p>
                                                <strong>
                                                    Incidencias detectadas:{" "}
                                                </strong>
                                                {
                                                    vistaPrevia.resumenValidacion
                                                        .totalErrores
                                                }
                                            </p>

                                            <p>
                                                <strong>
                                                    Direcciones válidas:{" "}
                                                </strong>
                                                {
                                                    vistaPrevia.resumenValidacion
                                                        .direccionesValidas
                                                }
                                            </p>

                                            <p>
                                                <strong>
                                                    Direcciones finalmente aptas:{" "}
                                                </strong>
                                                {
                                                    vistaPrevia.resumenValidacion
                                                        .direccionesAptas
                                                }
                                            </p>
                                        </details>
                                    )}

                                    {/* ENVÍOS ANTERIORES */}
                                    <p>
                                        <strong>
                                            Direcciones excluidas por
                                            envíos anteriores:{" "}
                                        </strong>
                                        {vistaPrevia.cantidadDuplicados}
                                    </p>

                                    {vistaPrevia.cantidadDuplicados > 0 && (
                                        <details>
                                            <summary>
                                                Ver direcciones excluidas
                                                por envíos anteriores
                                            </summary>

                                            <ul>
                                                {vistaPrevia.duplicados?.map(
                                                    (duplicado, indice) => (
                                                        <li
                                                            key={`${duplicado.email}-${indice}`}
                                                        >
                                                            {duplicado.email}
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        </details>
                                    )}

                                    {/* ASUNTO PERSONALIZADO */}
                                    <p>
                                        <strong>
                                            Asunto de ejemplo:{" "}
                                        </strong>
                                        {vistaPrevia.destinatariosAptos?.[0]?.asunto ||
                                            vistaPrevia.destinatarios?.[0]?.asunto ||
                                            "Sin asunto"}
                                    </p>

                                    {/* SEGURIDAD */}
                                    <p>
                                        <strong>Estado: </strong>
                                        Solo vista previa.
                                        No se ha enviado ningún correo.
                                    </p>

                                    {/* DESTINATARIOS APTOS */}
                                    <details>
                                        <summary>
                                            Ver destinatarios aptos para el envío
                                        </summary>

                                        <ul>
                                            {vistaPrevia.destinatariosAptos?.map(
                                                (destinatario, indice) => {
                                                    const id = Number(
                                                        destinatario.id_entidad
                                                    );

                                                    return (
                                                        <li
                                                            key={`${id}-${indice}`}
                                                        >
                                                            <label>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        destinatariosSeleccionados.includes(id)
                                                                    }
                                                                    onChange={() => {
                                                                        setDestinatariosSeleccionados(
                                                                            (anteriores) =>
                                                                                anteriores.includes(id)
                                                                                    ? anteriores.filter(
                                                                                        (actual) =>
                                                                                            actual !== id
                                                                                    )
                                                                                    : [
                                                                                        ...anteriores,
                                                                                        id
                                                                                    ]
                                                                        );
                                                                    }}
                                                                />

                                                                <strong>
                                                                    {destinatario.nombre}
                                                                </strong>

                                                                {" — "}

                                                                {obtenerDirecciones(
                                                                    destinatario
                                                                ).join(", ")}
                                                            </label>
                                                        </li>
                                                    );
                                                }
                                            )}
                                        </ul>
                                    </details>

                                    {/* APLICAR SELECCIÓN MANUAL */}
                                    <button
                                        type="button"
                                        disabled={
                                            procesando ||
                                            destinatariosSeleccionados.length === 0
                                        }
                                        onClick={aplicarSeleccionDestinatarios}
                                    >
                                        {procesando
                                            ? "Preparando selección..."
                                            : "Aplicar selección de destinatarios"}
                                    </button>

                                    {/* AVISO SI NO HAY DESTINATARIOS */}
                                    {destinatariosSeleccionados.length === 0 && (
                                        <div
                                            role="status"
                                            style={{
                                                backgroundColor: "#fff1f0",
                                                border: "1px solid #e57373",
                                                borderLeft: "4px solid #d32f2f",
                                                borderRadius: "6px",
                                                padding: "12px 15px",
                                                marginTop: "10px",
                                                marginBottom: "12px",
                                                color: "#b71c1c",
                                                fontSize: "13px"
                                            }}
                                        >
                                            <strong>
                                                ⚠ Atención:
                                            </strong>{" "}

                                            No has seleccionado ningún destinatario.

                                            <p style={{ margin: "5px 0 0" }}>
                                                Selecciona al menos una empresa
                                                para poder aplicar la selección.
                                            </p>
                                        </div>
                                    )}

                                    {/* CONTENIDO DEL CORREO */}
                                    <h4>
                                        Contenido del correo:
                                    </h4>

                                    <iframe
                                        title={`Vista previa de ${email.nombre}`}
                                        sandbox=""
                                        srcDoc={
                                            vistaPrevia.htmlVistaPrevia || ""
                                        }
                                        style={{
                                            width: "100%",
                                            height: "400px",
                                            border: "1px solid #ccc",
                                            borderRadius: "8px",
                                            backgroundColor: "white"
                                        }}
                                    />

                                </div>

                                {/* PROBAR CONFIRMACIÓN SIN ENVIAR */}
                                <button
                                    type="button"
                                    onClick={() =>
                                        setMostrarConfirmacion(true)
                                    }
                                >
                                    Probar confirmación
                                </button>

                                {/* ENVÍO REAL DESACTIVADO */}
                                <button
                                    type="button"
                                    disabled={true}
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "8px"
                                    }}
                                >
                                    Enviar campaña
                                </button>

                                {/* VENTANA DE CONFIRMACIÓN */}
                                {mostrarConfirmacion && (
                                    <div
                                        style={{
                                            padding: "20px",
                                            marginTop: "15px",
                                            border: "1px solid #cccccc",
                                            borderRadius: "8px",
                                            backgroundColor: "#f8f9fa"
                                        }}
                                    >
                                        <h4>
                                            ¿Confirmas el envío de esta campaña?
                                        </h4>

                                        <p>
                                            Revisa los destinatarios antes
                                            de continuar.
                                        </p>

                                        <p>
                                            <strong>
                                                Importante:
                                            </strong>{" "}
                                            Los envíos reales siguen desactivados
                                            durante las pruebas.
                                        </p>

                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "10px"
                                            }}
                                        >
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setMostrarConfirmacion(false)
                                                }
                                            >
                                                Cancelar
                                            </button>

                                            <button
                                                type="button"
                                                disabled={true}
                                                title="Pendiente de autorización de Jaime"
                                            >
                                                Confirmar Envío
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* MENSAJE DE ENVÍO */}
                                {mensajeEnvio && (
                                    <div
                                        style={{
                                            backgroundColor: "#e8f7ed",
                                            color: "#187a3b",
                                            border: "1px solid #a3dfb5",
                                            borderRadius: "8px",
                                            padding: "14px 18px",
                                            marginTop: "15px"
                                        }}
                                    >
                                        <span>✓ </span>
                                        <span>{mensajeEnvio}</span>
                                    </div>
                                )}

                                {/* CERRAR VISTA PREVIA */}
                                <button
                                    type="button"
                                    disabled={procesando}
                                    onClick={limpiarVistaPrevia}
                                >
                                    Cerrar vista previa
                                </button>

                            </div>
                        )}
                    </div>
                );
            })}

        </div>
    );
}

export default GestionEmails;
