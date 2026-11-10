
const fs = require("fs/promises");
const { createReadStream } = require("fs");
const csv = require("csv-parser");
const readXlsxFile = require("read-excel-file/node");
const pool = require("../db/connection");


//=====NORMALIZAR CORREOS=====//
const normalizarEmail = (email) => {
    return String(email ?? "").trim().toLowerCase();
};


//=====VALIDAR CORREO ELECTRÓNICO=====//
const emailValido = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};


//=====CONSULTAR CORREOS EXISTENTES EN POSTGRESQL=====//
const consultarCorreosExistentes = async (conexion) => {

    const resultadoEntidades = await conexion.query(
        `SELECT email1, email2, email3, email4, email5
         FROM entidad`
    );

    const correosRegistrados = new Set();

    resultadoEntidades.rows.forEach((entidad) => {

        [
            entidad.email1,
            entidad.email2,
            entidad.email3,
            entidad.email4,
            entidad.email5
        ].forEach((email) => {

            const correo = normalizarEmail(email);

            if (correo) {
                correosRegistrados.add(correo);
            }

        });

    });

    const resultadoEnvios = await conexion.query(
        `SELECT email_destino
         FROM registro_envios_empresas
         WHERE email_destino IS NOT NULL`
    );

    const correosAnteriores = new Set(
        resultadoEnvios.rows.map(
            (fila) => normalizarEmail(fila.email_destino)
        )
    );

    return {
        correosRegistrados,
        correosAnteriores
    };

};


//=====OBTENER LOS CORREOS DE UNA ENTIDAD=====//
const obtenerCorreosEmpresa = (empresa) => {

    const email = normalizarEmail(empresa?.email);
    const email2 = normalizarEmail(empresa?.email2);

    return {
        email,
        email2,
        correos: [email, email2].filter(Boolean)
    };

};


//=====VALIDAR Y DETECTAR DUPLICADOS EN EXCEL Y CSV=====//
const revisarEntidades = async (empresas) => {

    const {
        correosRegistrados,
        correosAnteriores
    } = await consultarCorreosExistentes(pool);

    const correosVistos = new Set();

    const empresasRevisadas = empresas.map((empresa) => {

        const {
            email,
            email2,
            correos
        } = obtenerCorreosEmpresa(empresa);

        //=====DETECTAR DUPLICADOS EN EL ARCHIVO=====//
        const duplicadoEnExcel =
            (email2 !== "" && email === email2) ||
            correos.some(
                (correo) => correosVistos.has(correo)
            );

        //=====COMPROBAR ENVÍOS ANTERIORES=====//
        const registradoAnteriormente = correos.some(
            (correo) => correosAnteriores.has(correo)
        );

        //=====COMPROBAR SI EXISTE EN POSTGRESQL=====//
        const existeEnBaseDatos = correos.some(
            (correo) => correosRegistrados.has(correo)
        );

        correos.forEach((correo) => {
            correosVistos.add(correo);
        });

        //=====VALIDAR EMAIL PRINCIPAL=====//
        const correoPrincipalValido =
            emailValido(email) && email.length <= 255;

        //=====VALIDAR EMAIL SECUNDARIO=====//
        const correoSecundarioValido =
            !email2 ||
            (emailValido(email2) && email2.length <= 255);

        //=====VALIDAR NOMBRE=====//
        const nombreValido =
            empresa.nombre !== "" &&
            empresa.nombre.length <= 150;

        //=====VALIDAR TIPO DE ENTIDAD=====//
        const tipoEntidadValido =
            empresa.tipo_entidad === "colegio" ||
            empresa.tipo_entidad === "empresa";

        return {
            ...empresa,
            duplicadoEnExcel,
            registradoAnteriormente,
            existeEnBaseDatos,
            datosValidos:
                nombreValido &&
                correoPrincipalValido &&
                correoSecundarioValido &&
                tipoEntidadValido
        };

    });

    //=====DEVOLVER RESULTADOS DE LAS VALIDACIONES=====//
    return {

        totalFilas: empresasRevisadas.length,

        empresas: empresasRevisadas,

        duplicadosEnExcel: empresasRevisadas.filter(
            (empresa) => empresa.duplicadoEnExcel
        ).length,

        registradosAnteriormente: empresasRevisadas.filter(
            (empresa) => empresa.registradoAnteriormente
        ).length,

        existentesEnBaseDatos: empresasRevisadas.filter(
            (empresa) => empresa.existeEnBaseDatos
        ).length,

        datosInvalidos: empresasRevisadas.filter(
            (empresa) => !empresa.datosValidos
        ).length

    };

};


//=====PREVISUALIZAR EXCEL SIN GUARDAR=====//
const previsualizarExcel = async (req, res) => {

    const archivo = req.file;

    if (!archivo) {
        return res.status(400).json({
            error: "Debes seleccionar un archivo Excel"
        });
    }



    /*----Validar la extensión del archivo  Excel----*/
    if (!archivo.originalname.toLowerCase().endsWith(".xlsx")) {

        await fs.unlink(archivo.path).catch(() => { });

        return res.status(400).json({

            error: "Formato de archivo no válido. Debes subir un Excel (.xlsx)."

        });
        

    }

    try {

        //=====LEER TODAS LAS HOJAS DEL EXCEL=====//
        const hojas = await readXlsxFile(archivo.path, {
            getSheets: true
        });

        const empresas = [];

        //=====RECORRER LAS HOJAS=====//
        for (const hoja of hojas) {

            hoja.data.forEach((fila, indice) => {

                const nombre = String(
                    fila[0] ?? ""
                ).trim();

                const email = String(
                    fila[1] ?? ""
                ).trim();

                const email2 = String(
                    fila[2] ?? ""
                ).trim();

                const tipo_entidad = String(
                    fila[3] ?? ""
                ).trim().toLowerCase();

                // Ignoramos filas completamente vacías
                if (!nombre && !email && !email2) {
                    return;
                }

                empresas.push({
                    numeroFila: indice + 1,
                    hoja: hoja.sheet,
                    nombre,
                    email,
                    email2,
                    tipo_entidad
                });

            });

        }

        //=====REUTILIZAR VALIDACIONES=====//
        const resultado = await revisarEntidades(empresas);

        return res.json(resultado);

    } catch (error) {

        console.error(
            "Error al previsualizar el Excel:",
            error
        );

        return res.status(500).json({
            error: "No se ha podido revisar el Excel"
        });

    } finally {

        await fs.unlink(archivo.path).catch(() => { });

    }

};


//=====LEER ARCHIVO CSV SIN GUARDAR=====//
const leerArchivoCsv = (rutaArchivo) => {

    return new Promise((resolve, reject) => {

        const filas = [];

        const lectura = createReadStream(rutaArchivo);

        const parser = csv({
            mapHeaders: ({ header }) =>
                header.replace(/^\uFEFF/, "").trim()
        });

        lectura.on("error", reject);

        parser.on("error", reject);

        parser.on("data", (fila) => {
            filas.push(fila);
        });

        parser.on("end", () => {
            resolve(filas);
        });

        lectura.pipe(parser);

    });

};


//=====PREVISUALIZAR CSV SIN GUARDAR=====//
const previsualizarCsv = async (req, res) => {

    const archivo = req.file;

    if (!archivo) {

        return res.status(400).json({

            error: "Debes seleccionar un archivo CSV"

        });
    }



    //=====VALIDAR LA EXTENSIÓN DEL ARCHIVO CSV=====//
    if (!archivo.originalname.toLowerCase().endsWith(".csv")) {

        await fs.unlink(archivo.path).catch(() => { });

        return res.status(400).json({

            error: "Formato de archivo no válido. Debes subir un CSV."

        });

    }

    try {

        //=====LEER LAS FILAS DEL CSV=====//
        const filas = await leerArchivoCsv(archivo.path);

        //=====ADAPTAR DATOS AL FORMATO DEL EXCEL=====//
        const empresas = filas.map((fila, indice) => {

            return {
                numeroFila: indice + 2,
                hoja: "CSV",
                nombre: String(fila.nombre ?? "").trim(),
                email: String(
                    fila.email1 ?? fila.email ?? ""
                ).trim(),
                email2: String(fila.email2 ?? "").trim(),
                tipo_entidad: String(
                    fila.tipo_entidad ?? ""
                ).trim().toLowerCase()
            };

        });

        //=====REUTILIZAR VALIDACIONES=====//
        const resultado = await revisarEntidades(empresas);

        return res.json(resultado);

    } catch (error) {

        console.error(
            "Error al previsualizar CSV:",
            error
        );

        return res.status(500).json({
            error: "No se ha podido revisar el CSV"
        });

    } finally {

        await fs.unlink(archivo.path).catch(() => { });

    }

};


//=====CONFIRMAR IMPORTACIÓN DE CAMPAÑAS=====//
const confirmarImportacion = async (req, res) => {

    const empresas = req.body?.empresas;
    const entidades = req.body?.entidades ?? empresas;

    const nombreCampana = String(
        req.body?.nombreCampana ?? ""
    ).trim();

    //=====VALIDAR NOMBRE DE CAMPAÑA=====//
    if (!nombreCampana || nombreCampana.length > 150) {

        return res.status(400).json({
            error: "Debes indicar un nombre de campaña válido"
        });

    }

    //=====COMPROBAR ENTIDADES SELECCIONADAS=====//
    if (!Array.isArray(entidades) || entidades.length === 0) {

        return res.status(400).json({
            error: "Debes seleccionar al menos una entidad"
        });

    }

    if (entidades.length > 5000) {

        return res.status(400).json({
            error: "Se ha superado el límite de entidades"
        });

    }

    let cliente;

    try {

        //=====ABRIR CONEXIÓN Y TRANSACCIÓN=====//
        cliente = await pool.connect();

        await cliente.query("BEGIN");

        await cliente.query(
            "SELECT pg_advisory_xact_lock($1)",
            [20261021]
        );

        //=====COMPROBAR DUPLICADOS NUEVAMENTE=====//
        const {
            correosRegistrados,
            correosAnteriores
        } = await consultarCorreosExistentes(cliente);

        const correosVistos = new Set();
        const entidadesValidas = [];
        const errores = [];

        //=====VALIDAR ENTIDADES SELECCIONADAS=====//
        entidades.forEach((entidad, indice) => {

            const nombre = String(
                entidad?.nombre ?? ""
            ).trim();

            const tipoEntidad = String(
                entidad?.tipo_entidad ?? ""
            ).trim().toLowerCase();

            const {
                email,
                email2,
                correos
            } = obtenerCorreosEmpresa(entidad);

            const fila = entidad?.numeroFila ?? indice + 1;
            const hoja = entidad?.hoja ?? "";

            let motivo = null;

            if (!nombre || nombre.length > 150) {

                motivo = "Nombre vacío o demasiado largo";

            } else if (
                tipoEntidad !== "colegio" &&
                tipoEntidad !== "empresa"
            ) {

                motivo = "El tipo de entidad debe ser colegio o empresa";

            } else if (
                !emailValido(email) ||
                email.length > 255
            ) {

                motivo = "Correo principal no válido";

            } else if (
                email2 &&
                (!emailValido(email2) || email2.length > 255)
            ) {

                motivo = "Correo secundario no válido";

            } else if (
                (email2 && email === email2) ||
                correos.some(
                    (correo) => correosVistos.has(correo)
                )
            ) {

                motivo = "Correo repetido en la selección";

            } else if (
                correos.some(
                    (correo) => correosRegistrados.has(correo)
                )
            ) {

                motivo = "El correo ya existe en la base de datos";

            } else if (
                correos.some(
                    (correo) => correosAnteriores.has(correo)
                )
            ) {

                motivo = "El correo aparece en el historial de envíos";

            }

            //=====REGISTRAR CORREOS REVISADOS=====//
            correos.forEach((correo) => {
                correosVistos.add(correo);
            });

            if (motivo) {

                errores.push({
                    fila,
                    pestaña: hoja,
                    entidad: nombre,
                    error: motivo
                });

            } else {

                entidadesValidas.push({
                    nombre,
                    email,
                    email2,
                    tipoEntidad
                });

            }

        });

        //=====CANCELAR SI HAY ERRORES=====//
        if (errores.length > 0) {

            await cliente.query("ROLLBACK");

            return res.status(409).json({

                error: "Hay entidades que necesitan revisión",

                totalProcesados: entidades.length,

                correctos: 0,

                incorrectos: errores.length,

                errores

            });

        }

        //=====CREAR CAMPAÑA EN POSTGRESQL=====//
        const resultadoCampana = await cliente.query(

            `INSERT INTO campana (nombre)
             VALUES ($1)
             RETURNING id_campana`,

            [nombreCampana]

        );

        const idCampana =
            resultadoCampana.rows[0].id_campana;

        const idsImportados = [];

        //=====GUARDAR ENTIDADES=====//
        for (const entidad of entidadesValidas) {

            const resultado = await cliente.query(

                `INSERT INTO entidad
                (
                    nombre,
                    direccion,
                    email1,
                    email2,
                    email3,
                    email4,
                    email5,
                    telefono,
                    otra_informacion,
                    estado,
                    tipo_entidad
                )
                VALUES
                (
                    $1, $2, $3, $4, $5,
                    $6, $7, $8, $9, $10, $11
                )
                RETURNING id_entidad`,

                [
                    entidad.nombre,
                    "No indicada",
                    entidad.email,
                    entidad.email2 || null,
                    null,
                    null,
                    null,
                    null,
                    null,
                    true,
                    entidad.tipoEntidad
                ]

            );

            const idEntidad =
                resultado.rows[0].id_entidad;

            idsImportados.push(idEntidad);

            //=====RELACIONAR ENTIDAD CON CAMPAÑA=====//
            await cliente.query(

                `INSERT INTO campana_entidad
                 (id_campana, id_entidad)
                 VALUES ($1, $2)`,

                [idCampana, idEntidad]

            );

        }

        //=====CONFIRMAR CAMBIOS=====//
        await cliente.query("COMMIT");

        //=====DEVOLVER RESULTADOS=====//
        return res.status(201).json({

            mensaje: "Entidades importadas correctamente",

            idCampana,

            nombreCampana,

            totalProcesados: entidades.length,

            correctos: idsImportados.length,

            incorrectos: 0,

            idsImportados,

            errores: []

        });

    } catch (error) {

        if (cliente) {
            await cliente.query("ROLLBACK").catch(() => { });
        }

        console.error(
            "Error al confirmar la importación:",
            error
        );

        return res.status(500).json({
            error: "No se ha podido completar la importación"
        });

    } finally {

        if (cliente) {
            cliente.release();
        }

    }

};




//=====OBTENER TODAS LAS CAMPAÑAS=====//
const getCampanas = async (req, res) => {

    try {

        const resultado = await pool.query(
            `SELECT
                c.id_campana,
                c.nombre,
                COUNT(ce.id_entidad) AS total_entidades
             FROM campana c
             LEFT JOIN campana_entidad ce
                ON c.id_campana = ce.id_campana
             GROUP BY c.id_campana, c.nombre
             ORDER BY c.id_campana DESC`
        );

        return res.json(resultado.rows);

    } catch (error) {

        console.error("Error al obtener campañas:", error);

        return res.status(500).json({
            error: "No se pudieron obtener las campañas"
        });

    }

};




//=====OBTENER ENTIDADES DE UNA CAMPAÑA=====//
const getEntidadesCampana = async (req, res) => {

    try {

        const { id_campana } = req.params;

        if (!/^[1-9]\d*$/.test(id_campana)) {
            return res.status(400).json({
                error: "El ID de la campaña no es válido"
            });
        }

        const resultado = await pool.query(
            `SELECT
                e.*
             FROM entidad e
             INNER JOIN campana_entidad ce
                ON e.id_entidad = ce.id_entidad
             WHERE ce.id_campana = $1
             ORDER BY e.id_entidad`,
            [id_campana]
        );

        return res.json(resultado.rows);

    } catch (error) {

        console.error("Error al obtener entidades de la campaña:", error);

        return res.status(500).json({
            error: "No se pudieron obtener las entidades"
        });

    }

};



//=====EXPORTAR LAS FUNCIONES=====//
module.exports = {

    previsualizarExcel,
    previsualizarCsv,
    confirmarImportacion,
    getCampanas,
    getEntidadesCampana

};
