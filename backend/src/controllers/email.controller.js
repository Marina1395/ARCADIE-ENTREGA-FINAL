const pool = require("../db/connection");

const emailModel = require("../models/email.model");

const campanaEnvioModel = require("../models/campanaEnvio.model");


// ==========================================
// CONFIGURACIÓN DE SEGURIDAD
// ==========================================

// Los envíos reales permanecen desactivados.
const ENVIO_REAL_HABILITADO = false;

// Comprobación básica del formato de un email.
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

const normalizarEmail = (valor) => {
    return String(valor || "").trim().toLowerCase();
};


const mensajeError = (error) => {
    return error instanceof Error
        ? error.message
        : String(error);
};


// ==========================================
// 1. OBTENER TODAS LAS PLANTILLAS
// ==========================================

const getEmails = async (req, res) => {

    try {

        const emails = await emailModel.getEmails();

        return res.json(emails);

    } catch (error) {

        console.error("Error al obtener emails:", error);

        return res.status(500).json({
            error: "Error al obtener los emails"
        });

    }

};


// ==========================================
// 2. OBTENER UNA PLANTILLA POR ID
// ==========================================

const getEmailById = async (req, res) => {

    try {

        const email = await emailModel.getEmailById(
            req.params.id_email
        );

        if (!email) {

            return res.status(404).json({
                error: "Email no encontrado"
            });

        }

        return res.json(email);

    } catch (error) {

        console.error("Error al obtener email:", error);

        return res.status(500).json({
            error: "Error al obtener el email"
        });

    }

};


// ==========================================
// 3. CREAR UNA PLANTILLA
// ==========================================

const createEmail = async (req, res) => {

    try {

        const {
            nombre,
            asunto_plantilla,
            cuerpo_html_plantilla,
            activo,
            usuario_creacion
        } = req.body;

        const email = await emailModel.createEmail(
            nombre,
            asunto_plantilla,
            cuerpo_html_plantilla,
            activo,
            usuario_creacion
        );

        return res.status(201).json(email);

    } catch (error) {

        console.error("Error al crear email:", error);

        return res.status(500).json({
            error: "Error al crear el email"
        });

    }

};


// ==========================================
// 4. MODIFICAR UNA PLANTILLA
// ==========================================

const updateEmail = async (req, res) => {

    try {

        const {
            nombre,
            asunto_plantilla,
            cuerpo_html_plantilla
        } = req.body;

        const email = await emailModel.updateEmail(
            req.params.id_email,
            nombre,
            asunto_plantilla,
            cuerpo_html_plantilla
        );

        if (!email) {

            return res.status(404).json({
                error: "Email no encontrado"
            });

        }

        return res.json(email);

    } catch (error) {

        console.error("Error al modificar email:", error);

        return res.status(500).json({
            error: "Error al modificar el email"
        });

    }

};


// ==========================================
// 5. ACTIVAR O DESACTIVAR UNA PLANTILLA
// ==========================================

const updateEstadoEmail = async (req, res) => {

    try {

        const { activo } = req.body;

        if (typeof activo !== "boolean") {

            return res.status(400).json({
                error: "El estado debe ser true o false"
            });

        }

        const email = await emailModel.updateEstadoEmail(
            req.params.id_email,
            activo
        );

        if (!email) {

            return res.status(404).json({
                error: "Email no encontrado"
            });

        }

        return res.json(email);

    } catch (error) {

        console.error("Error al cambiar estado:", error);

        return res.status(500).json({
            error: "Error al cambiar el estado del email"
        });

    }

};


// ==========================================
// 6. OBTENER ENTIDADES DE UNA CAMPAÑA
// ==========================================

const obtenerEntidadesDeCampana = async (idCampana) => {

    const resultado = await pool.query(
        `SELECT e.*
         FROM entidad e
         INNER JOIN campana_entidad ce
            ON e.id_entidad = ce.id_entidad
         WHERE ce.id_campana = $1
           AND e.estado = true
         ORDER BY e.id_entidad`,
        [idCampana]
    );

    return resultado.rows;

};


// ==========================================
// 7. PERSONALIZAR LA PLANTILLA
// ==========================================

const personalizarTexto = (texto, entidad) => {

    const nombre = String(
        entidad.nombre || ""
    ).trim();

    const ciudad = String(
        entidad.ciudad || entidad.direccion || ""
    ).trim();

    return String(texto || "")
        .replaceAll("[NOMBRE]", nombre)
        .replaceAll("{{NOMBRE_EMPRESA}}", nombre)
        .replaceAll("{{NOMBRE_COLEGIO}}", nombre)
        .replaceAll("{{NOMBRE}}", nombre)
        .replaceAll("{{CIUDAD}}", ciudad)
        .replaceAll("${nombreColegio}", nombre)
        .replaceAll("${nombreEmpresa}", nombre);

};


// ==========================================
// 8. PREPARAR CORREO PARA UNA ENTIDAD
// ==========================================

const prepararCorreo = (entidad, plantilla) => {

    const nombre = String(
        entidad.nombre || ""
    ).trim();

    const asunto = personalizarTexto(
        plantilla.asunto_plantilla,
        entidad
    );

    const html = personalizarTexto(
        plantilla.cuerpo_html_plantilla,
        entidad
    ).replaceAll("{{ASUNTO}}", asunto);

    const destinatarios = [
        entidad.email1,
        entidad.email2,
        entidad.email3,
        entidad.email4,
        entidad.email5
    ]
        .map(normalizarEmail)
        .filter(Boolean);

    return {
        id_entidad: Number(entidad.id_entidad),
        nombre,
        destinatario: destinatarios[0] || null,
        email2: destinatarios[1] || null,
        destinatarios,
        asunto,
        html
    };

};


// ==========================================
// 9. VALIDAR DESTINATARIOS DE LA CAMPAÑA
// ==========================================

// NUEVA MEJORA:
//
// Antes, un correo incorrecto detenía
// toda la preparación de la campaña.
//
// Ahora separamos:
// - Correos válidos.
// - Direcciones con errores.
//
// Los errores se registran para revisión,
// pero no bloquean los correos correctos.

const validarDestinatarios = (correos) => {

    const correosValidos = [];

    const direcciones = [];

    const erroresValidacion = [];

    // Guardamos las direcciones que ya hemos visto
    // para detectar repetidos dentro de la campaña.
    const direccionesEncontradas = new Set();

    for (const correo of correos) {

        const idEntidad = correo.id_entidad;

        const nombreEntidad = correo.nombre;

        // ==================================
        // COMPROBAR NOMBRE DE LA ENTIDAD
        // ==================================

        if (!nombreEntidad) {

            erroresValidacion.push({
                id_entidad: idEntidad,
                nombre: "Entidad sin nombre",
                email: null,
                motivo: "La entidad no tiene nombre."
            });

            continue;

        }

        // ==================================
        // COMPROBAR QUE TENGA DIRECCIONES
        // ==================================

        if (correo.destinatarios.length === 0) {

            erroresValidacion.push({
                id_entidad: idEntidad,
                nombre: nombreEntidad,
                email: null,
                motivo: "La entidad no tiene direcciones de correo."
            });

            continue;

        }

        const direccionesValidasEntidad = [];

        // ==================================
        // REVISAR CADA DIRECCIÓN
        // ==================================

        for (const direccion of correo.destinatarios) {

            // Comprobar formato incorrecto.

            if (
                direccion.length > 255 ||
                !FORMATO_EMAIL.test(direccion)
            ) {

                erroresValidacion.push({
                    id_entidad: idEntidad,
                    nombre: nombreEntidad,
                    email: direccion,
                    motivo: "Formato de correo incorrecto."
                });

                continue;

            }

            // Comprobar dirección repetida
            // dentro de la misma campaña.

            if (direccionesEncontradas.has(direccion)) {

                erroresValidacion.push({
                    id_entidad: idEntidad,
                    nombre: nombreEntidad,
                    email: direccion,
                    motivo: "Dirección repetida dentro de la campaña."
                });

                continue;

            }

            // Si llega aquí, la dirección es válida.

            direccionesEncontradas.add(direccion);

            direccionesValidasEntidad.push(direccion);

            direcciones.push(direccion);

        }

        // ==================================
        // GUARDAR ENTIDAD CON CORREOS VÁLIDOS
        // ==================================

        // Una entidad puede tener cinco direcciones.
        // Si una es incorrecta y cuatro son válidas,
        // conservamos las cuatro válidas.

        if (direccionesValidasEntidad.length > 0) {

            correosValidos.push({
                ...correo,
                destinatarios: direccionesValidasEntidad,
                destinatario: direccionesValidasEntidad[0] || null,
                email2: direccionesValidasEntidad[1] || null
            });

        }

    }

    return {
        correosValidos,
        direcciones,
        erroresValidacion
    };

};


// ==========================================
// 10. VISTA PREVIA Y CONTROL DEL ENVÍO
// ==========================================

const enviarEmail = async (req, res) => {

    try {


    


        const { id_email } = req.params;

        // ==================================
        // RECIBIR DATOS DE REACT
        // ==================================

        const {
            tipo_entidad,
            confirmar_envio,
            id_campana,
            ids_destinatarios
        } = req.body || {};


        // ==================================
        // BLOQUEAR TODOS LOS ENVÍOS REALES
        // ==================================

        if (!ENVIO_REAL_HABILITADO) {

            if (confirmar_envio === true) {

                return res.status(403).json({
                    error: "Todos los envíos reales están desactivados hasta terminar la revisión."
                });

            }

        }


        // ==================================
        // VALIDAR EL TIPO DE OPERACIÓN
        // ==================================

        if (confirmar_envio !== false) {

            return res.status(400).json({
                error: "Solo está permitida la vista previa. Indica confirmar_envio: false."
            });

        }


        // ==================================
        // VALIDAR TIPO DE ENTIDAD
        // ==================================

        if (
            !["colegio", "empresa", "todos"].includes(
                tipo_entidad
            )
        ) {

            return res.status(400).json({
                error: "Tipo de entidad no válido."
            });

        }


        // ==================================
        // VALIDAR ID DE LA CAMPAÑA
        // ==================================

        const idCampana = Number(id_campana);

        if (
            id_campana === null ||
            id_campana === undefined ||
            id_campana === "" ||
            !Number.isSafeInteger(idCampana) ||
            idCampana <= 0
        ) {

            return res.status(400).json({
                error: "Selecciona una campaña válida."
            });

        }


        // ==================================
        // VALIDAR SELECCIÓN MANUAL
        // ==================================

        // Si React no envía ids_destinatarios,
        // se utilizan todas las entidades de la campaña.
        //
        // Si React envía una lista,
        // se utilizan únicamente esas entidades.

        let idsSeleccionados = null;

        if (ids_destinatarios !== undefined) {

            if (!Array.isArray(ids_destinatarios)) {

                return res.status(400).json({
                    error: "La selección de destinatarios debe ser una lista."
                });

            }

            idsSeleccionados = ids_destinatarios;

            const idsValidos = idsSeleccionados.every(
                (id) =>
                    typeof id === "number" &&
                    Number.isSafeInteger(id) &&
                    id > 0
            );

            if (!idsValidos) {

                return res.status(400).json({
                    error: "La selección contiene identificadores incorrectos."
                });

            }

            if (
                new Set(idsSeleccionados).size !==
                idsSeleccionados.length
            ) {

                return res.status(400).json({
                    error: "Hay destinatarios repetidos en la selección."
                });

            }

        }


        // ==================================
        // OBTENER PLANTILLA SELECCIONADA
        // ==================================

        const plantilla = await emailModel.getEmailById(
            id_email
        );

        if (!plantilla) {

            return res.status(404).json({
                error: "La plantilla seleccionada no existe."
            });

        }


        // ==================================
        // COMPROBAR QUE ESTÉ ACTIVA
        // ==================================

        if (!plantilla.activo) {

            return res.status(400).json({
                error: "La plantilla seleccionada está desactivada."
            });

        }


        // ==================================
        // VALIDAR CONTENIDO DE PLANTILLA
        // ==================================

        if (
            typeof plantilla.asunto_plantilla !== "string" ||
            !plantilla.asunto_plantilla.trim() ||
            typeof plantilla.cuerpo_html_plantilla !== "string" ||
            !plantilla.cuerpo_html_plantilla.trim()
        ) {

            return res.status(400).json({
                error: "La plantilla debe tener asunto y contenido HTML."
            });

        }


        // ==================================
        // OBTENER ENTIDADES DE LA CAMPAÑA
        // ==================================

        const entidades = await obtenerEntidadesDeCampana(
            idCampana
        );

        if (entidades.length === 0) {

            return res.status(404).json({
                error: "La campaña no tiene entidades activas."
            });

        }


        // ==================================
        // FILTRAR POR TIPO DE ENTIDAD
        // ==================================

        const entidadesFiltradas = entidades.filter(
            (entidad) => {

                if (tipo_entidad === "todos") {
                    return true;
                }

                return entidad.tipo_entidad === tipo_entidad;

            }
        );

        if (entidadesFiltradas.length === 0) {

            return res.status(404).json({
                error: "La campaña no contiene entidades activas de ese tipo."
            });

        }


        // ==================================
        // FILTRAR POR SELECCIÓN MANUAL
        // ==================================

        let entidadesSeleccionadas = entidadesFiltradas;

        if (idsSeleccionados !== null) {

            const idsDisponibles = new Set(
                entidadesFiltradas.map(
                    (entidad) => Number(entidad.id_entidad)
                )
            );

            const idsFueraDeCampana = idsSeleccionados.some(
                (id) => !idsDisponibles.has(id)
            );

            if (idsFueraDeCampana) {

                return res.status(400).json({
                    error: "Hay destinatarios que no pertenecen a la campaña o al tipo seleccionado."
                });

            }

            const conjuntoSeleccionados = new Set(
                idsSeleccionados
            );

            entidadesSeleccionadas = entidadesFiltradas.filter(
                (entidad) =>
                    conjuntoSeleccionados.has(
                        Number(entidad.id_entidad)
                    )
            );

        }


        // ==================================
        // PREPARAR CORREOS PERSONALIZADOS
        // ==================================

        const correos = entidadesSeleccionadas.map(
            (entidad) => prepararCorreo(entidad, plantilla)
        );


        // ==================================
        // VALIDAR DIRECCIONES SIN BLOQUEAR
        // TODA LA CAMPAÑA
        // ==================================

        const {
            correosValidos,
            direcciones,
            erroresValidacion
        } = validarDestinatarios(correos);


        // ==================================
        // COMPROBAR ENVÍOS ANTERIORES
        // ==================================

        const duplicados = [];

        for (const direccion of direcciones) {

            const enEstaCampana =
                await campanaEnvioModel.existeEnvioEnCampana(
                    idCampana,
                    direccion
                );

            const enOtraCampana =
                await campanaEnvioModel.existeEnvioEnOtraCampana(
                    idCampana,
                    direccion
                );

            const enHistorialAntiguo =
                await campanaEnvioModel.existeEnvioAnterior(
                    direccion
                );

            const emailEnvio =
                await campanaEnvioModel.correoYaEnviado(
                    direccion
                );

            if (
                enEstaCampana ||
                enOtraCampana ||
                enHistorialAntiguo ||
                emailEnvio
            ) {

                duplicados.push({
                    email: direccion,
                    enEstaCampana,
                    enOtraCampana,
                    enHistorialAntiguo,
                    emailEnvio
                });

            }

        }


        // ==================================
        // SEPARAR DIRECCIONES YA ENVIADAS
        // ==================================

        const emailDuplicados = new Set(
            duplicados.map(
                (duplicado) => duplicado.email
            )
        );

        const direccionesAptas = direcciones.filter(
            (direccion) => !emailDuplicados.has(direccion)
        );


        // ==================================
        // PREPARAR SOLO DESTINATARIOS APTOS
        // ==================================

        // Partimos de los correos que ya pasaron
        // la validación de formato.
        //
        // Después excluimos los que ya recibieron
        // correos anteriormente.

        const destinatariosAptos = correosValidos

            .map((correo) => {

                const aptos = correo.destinatarios.filter(
                    (direccion) => !emailDuplicados.has(direccion)
                );

                return {
                    ...correo,
                    destinatarios: aptos,
                    destinatario: aptos[0] || null,
                    email2: aptos[1] || null
                };

            })

            .filter(
                (correo) => correo.destinatarios.length > 0
            );


        // ==================================
        // CALCULAR RESUMEN DE VALIDACIÓN
        // ==================================

        const entidadesConErrores = new Set(
            erroresValidacion.map(
                (error) => error.id_entidad
            )
        );

        const resumenValidacion = {

            entidadesRevisadas: correos.length,

            entidadesConErrores: entidadesConErrores.size,

            direccionesConErrores: erroresValidacion.filter(
                (error) => error.email !== null
            ).length,

            totalErrores: erroresValidacion.length,

            direccionesValidas: direcciones.length,

            direccionesAptas: direccionesAptas.length,

            direccionesYaEnviadas: duplicados.length

        };


        // ==================================
        // DEVOLVER VISTA PREVIA
        // NO SE ENVÍA NINGÚN CORREO
        // ==================================

        return res.json({

            mensaje: "Vista previa preparada. No se ha enviado ningún correo.",

            id_campana: idCampana,

            id_email: Number(id_email),

            // Número de entidades revisadas.
            cantidad: correos.length,

            // Número de direcciones válidas,
            // antes de comprobar envíos anteriores.
            totalDirecciones: direcciones.length,

            // Direcciones que ya recibieron un correo.
            cantidadDuplicados: duplicados.length,

            duplicados: duplicados,

            // Direcciones finalmente aptas.
            cantidadAptos: direccionesAptas.length,

            direccionesAptas: direccionesAptas,

            // Entidades originales preparadas.
            destinatarios: correos,

            // Entidades que conservan al menos
            // una dirección apta.
            destinatariosAptos: destinatariosAptos,

            // Usamos una entidad apta como ejemplo
            // de la plantilla personalizada.
            htmlVistaPrevia:
                destinatariosAptos[0]?.html || null,

            // ==================================
            // NUEVA INFORMACIÓN DE ERRORES
            // ==================================

            cantidadErrores: erroresValidacion.length,

            erroresValidacion: erroresValidacion,

            resumenValidacion: resumenValidacion,

            // ==================================
            // SELECCIÓN MANUAL
            // ==================================

            seleccionManualAplicada:
                idsSeleccionados !== null,

            cantidadSeleccionados:
                entidadesSeleccionadas.length,

            // ==================================
            // SEGURIDAD
            // ==================================

            envioRealHabilitado: false

        });

    } catch (error) {

        console.error(
            "Error al preparar vista previa:",
            error
        );

        return res.status(500).json({
            error: mensajeError(error)
        });

    }

};


// ==========================================
// 11. EXPORTAR FUNCIONES
// ==========================================

module.exports = {
    getEmails,
    getEmailById,
    createEmail,
    updateEmail,
    updateEstadoEmail,
    enviarEmail
};