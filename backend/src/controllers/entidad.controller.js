const entidadModel = require("../models/entidad.model");
const fs = require("fs");
const csv = require("csv-parser");
const readXlsxFile = require("read-excel-file/node");


//==================================================
// 1. OBTENER TODAS LAS ENTIDADES
//==================================================

const getEntidades = async (req, res) => {

    try {

        const entidades = await entidadModel.getEntidades();

        return res.json(entidades);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Error al obtener las entidades"
        });

    }

};


//==================================================
// 2. OBTENER UNA ENTIDAD POR ID
//==================================================

const getEntidadById = async (req, res) => {

    try {

        const { id } = req.params;

        const entidad = await entidadModel.getEntidadById(id);

        if (!entidad) {

            return res.status(404).json({
                error: "Entidad no encontrada"
            });

        }

        return res.json(entidad);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Error al obtener la entidad"
        });

    }

};


//==================================================
// 3. CREAR UNA NUEVA ENTIDAD
//==================================================

const createEntidad = async (req, res) => {

    try {

        const {
            nombre,
            direccion,
            email1,
            email2,
            telefono,
            otra_informacion,
            estado,
            tipo_entidad,
            email3,
            email4,
            email5
        } = req.body;


        //Comprobamos los campos obligatorios
        if (!nombre || !direccion || !email1) {

            return res.status(400).json({
                error: "Nombre, dirección y email1 son obligatorios"
            });

        }



        // Comprobamos el formato de todos los correos
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const correos = [email1, email2, email3, email4, email5];

        for (const [indice, correo] of correos.entries()) {

            // Los correos opcionales pueden estar vacíos
            if (indice > 0 && (correo === null || correo === undefined || correo === "")) {
                continue;
            }

            if (typeof correo !== "string" || !formatoEmail.test(correo)) {
                return res.status(400).json({
                    error: `El email${indice + 1} no es válido`
                });
            }
        }

        //Comprobamos el tipo de entidad
        if (!["empresa", "colegio"].includes(tipo_entidad)) {

            return res.status(400).json({
                error: "El tipo de entidad debe ser empresa o colegio"
            });

        }


        //Guardamos la entidad en PostgreSQL
        const nuevaEntidad = await entidadModel.createEntidad(
            nombre,
            direccion,
            email1,
            email2,
            telefono,
            otra_informacion,
            estado ?? true,
            tipo_entidad,
            email3,
            email4,
            email5
        );


        return res.status(201).json(nuevaEntidad);

    } catch (error) {

        console.error(error);


        //PostgreSQL detecta una entidad duplicada
        if (error.code === "23505") {

            return res.status(409).json({
                error: "Esta entidad ya está registrada"
            });

        }


        return res.status(500).json({
            error: "Error al crear la entidad"
        });

    }

};


//==================================================
// 4. MODIFICAR UNA ENTIDAD
//==================================================

const updateEntidad = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            nombre,
            direccion,
            email1,
            email2,
            telefono,
            otra_informacion,
            estado,
            tipo_entidad,
            email3,
            email4,
            email5
        } = req.body;


        //Buscamos la entidad actual
        const entidadActual = await entidadModel.getEntidadById(id);


        if (!entidadActual) {

            return res.status(404).json({
                error: "Entidad no encontrada"
            });

        }


        const tipoFinal = tipo_entidad ?? entidadActual.tipo_entidad;


        if (!["empresa", "colegio"].includes(tipoFinal)) {

            return res.status(400).json({
                error: "El tipo de entidad debe ser empresa o colegio"
            });

        }


        // Comprobamos el formato de los cinco correos
        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // Utilizamos los nuevos correos o los que ya tiene la entidad
        const correos = [
            email1 ?? entidadActual.email1,
            email2 ?? entidadActual.email2,
            email3 ?? entidadActual.email3,
            email4 ?? entidadActual.email4,
            email5 ?? entidadActual.email5
        ];

        for (const [indice, correo] of correos.entries()) {

            // Los correos opcionales pueden estar vacíos
            if (indice > 0 && (correo === null || correo === undefined || correo === "")) {
                continue;
            }

            // Si el formato es incorrecto, rechazamos la modificación
            if (typeof correo !== "string" || !formatoEmail.test(correo)) {

                return res.status(400).json({
                    error: `El email${indice + 1} no es válido`
                });

            }

        }






        //Actualizamos los datos
        const entidadActualizada = await entidadModel.updateEntidad(
            id,
            nombre ?? entidadActual.nombre,
            direccion ?? entidadActual.direccion,
            email1 ?? entidadActual.email1,
            email2 ?? entidadActual.email2,
            telefono ?? entidadActual.telefono,
            otra_informacion ?? entidadActual.otra_informacion,
            estado ?? entidadActual.estado,
            tipoFinal,
            email3 ?? entidadActual.email3,
            email4 ?? entidadActual.email4,
            email5 ?? entidadActual.email5
        );


        return res.json(entidadActualizada);

    } catch (error) {

        console.error(error);


        if (error.code === "23505") {

            return res.status(409).json({
                error: "Esta entidad ya está registrada"
            });

        }


        return res.status(500).json({
            error: "Error al modificar la entidad"
        });

    }

};


//==================================================
// 5. CAMBIAR ESTADO ACTIVO / INACTIVO
//==================================================

const updateEstadoEntidad = async (req, res) => {

    try {

        const { id } = req.params;
        const { estado } = req.body;


        if (typeof estado !== "boolean") {

            return res.status(400).json({
                error: "El estado debe ser true o false"
            });

        }


        const entidadActualizada =
            await entidadModel.updateEstadoEntidad(id, estado);


        if (!entidadActualizada) {

            return res.status(404).json({
                error: "Entidad no encontrada"
            });

        }


        return res.json(entidadActualizada);

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Error al cambiar el estado de la entidad"
        });

    }

};


//==================================================
// 6. IMPORTAR ENTIDADES DESDE CSV
//==================================================

const importarArchivoCsv = async (req, res) => {

    try {

        const archivo = req.file;


        if (!archivo) {

            return res.status(400).json({
                error: "No se ha enviado ningún archivo CSV"
            });

        }


        const entidades = [];
        const errores = [];

        let numeroFila = 1;


        //Leemos el archivo CSV
        fs.createReadStream(archivo.path)

            .pipe(csv({

                mapHeaders: ({ header }) => header.trim()

            }))


            //Procesamos cada fila
            .on("data", (fila) => {

                numeroFila++;

                const erroresFila = [];


                //Limpiamos los espacios de los datos
                for (const campo in fila) {

                    fila[campo] = (fila[campo] || "").trim();

                }

                delete fila[""];


                //Comprobamos el tipo de entidad
                fila.tipo_entidad = (
                    fila.tipo_entidad || "colegio"
                ).toLowerCase();


                if (!["empresa", "colegio"].includes(fila.tipo_entidad)) {

                    erroresFila.push(
                        "El tipo de entidad debe ser empresa o colegio"
                    );

                }


                //Validamos el nombre
                if (!fila.nombre) {

                    erroresFila.push("La entidad no tiene nombre");

                } else if (fila.nombre.length > 150) {

                    erroresFila.push(
                        "El nombre supera los 150 caracteres"
                    );

                }


                //Validamos la dirección
                if (!fila.direccion) {

                    erroresFila.push("La entidad no tiene dirección");

                } else if (fila.direccion.length > 255) {

                    erroresFila.push(
                        "La dirección supera los 255 caracteres"
                    );

                }


                //Validamos el email
                const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


                if (!fila.email1) {

                    erroresFila.push("La entidad no tiene email1");

                } else if (
                    fila.email1.length > 255 ||
                    !formatoEmail.test(fila.email1)
                ) {

                    erroresFila.push("El email1 no es válido");

                }


                //Validamos el segundo email
                if (
                    fila.email2 &&
                    (
                        fila.email2.length > 255 ||
                        !formatoEmail.test(fila.email2)
                    )
                ) {

                    erroresFila.push("El email2 no es válido");

                }


                //Validamos el teléfono
                if (
                    fila.telefono &&
                    (
                        fila.telefono.length > 20 ||
                        !/^\+?\d+$/.test(fila.telefono)
                    )
                ) {

                    erroresFila.push("El teléfono no es válido");

                }


                //Validamos el estado
                fila.estado = (fila.estado || "").toUpperCase();


                if (!["SI", "NO"].includes(fila.estado)) {

                    erroresFila.push("El estado debe ser SI o NO");

                }


                //Guardamos errores o entidades válidas
                if (erroresFila.length > 0) {

                    errores.push({
                        fila: numeroFila,
                        entidad: fila.nombre,
                        errores: erroresFila
                    });

                } else {

                    fila.estado = fila.estado === "SI";
                    fila.numeroFila = numeroFila;

                    entidades.push(fila);

                }

            })


            //Controlamos errores de lectura
            .on("error", (error) => {

                console.error(error);

                if (!res.headersSent) {

                    return res.status(500).json({
                        error: "Error al leer el archivo CSV"
                    });

                }

            })


            //Cuando termina la lectura, guardamos las entidades
            .on("end", async () => {

                let entidadesGuardadas = 0;


                for (const entidad of entidades) {

                    try {

                        await entidadModel.createEntidad(
                            entidad.nombre,
                            entidad.direccion,
                            entidad.email1,
                            entidad.email2 || null,
                            entidad.telefono || null,
                            entidad.otra_informacion || null,
                            entidad.estado,
                            entidad.tipo_entidad
                        );


                        entidadesGuardadas++;

                    } catch (error) {

                        console.error(error);


                        errores.push({
                            fila: entidad.numeroFila,
                            entidad: entidad.nombre,
                            errores: [
                                error.code === "23505"
                                    ? "Esta entidad ya está registrada"
                                    : "Error al guardar la entidad en PostgreSQL"
                            ]
                        });

                    }

                }


                const totalProcesados = numeroFila - 1;


                //Creamos el informe
                const resultados = [
                    `Total procesados: ${totalProcesados}`,
                    `Correctos: ${entidadesGuardadas}`,
                    `Incorrectos: ${errores.length}`,
                    "",
                    "ERRORES:"
                ];


                for (const error of errores) {

                    resultados.push(
                        `Fila ${error.fila} - Entidad: ${error.entidad || "Sin nombre"
                        } - Error: ${error.errores.join(", ")}`
                    );

                }


                try {

                    fs.writeFileSync(
                        "resultado-importacion.txt",
                        resultados.join("\n")
                    );

                } catch (error) {

                    console.error(
                        "Error al crear el informe:",
                        error
                    );

                }


                return res.json({
                    mensaje: "Importación finalizada",
                    totalProcesados,
                    correctos: entidadesGuardadas,
                    incorrectos: errores.length,
                    errores
                });

            });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Error al importar el archivo CSV"
        });

    }

};


//==================================================
// 7. IMPORTAR EMPRESAS DESDE EXCEL
//    CON PESTAÑAS DINÁMICAS
//==================================================

const importarArchivoExcel = async (req, res) => {

    try {

        //Comprobamos que hemos recibido un archivo
        const archivo = req.file;


        if (!archivo) {

            return res.status(400).json({
                error: "No se ha enviado ningún archivo Excel"
            });

        }


        /*Leemos todas las pestañas del Excel*/
        const pestañas = await readXlsxFile(archivo.path, {

            getSheets: true

        });


        /*Creamos un array para reunir todas las filas*/
        const unionFilas = [];


        /*Recorremos todas las pestañas del archivo*/
        for (const pestaña of pestañas) {

            /*Recorremos las filas de cada pestaña*/
            pestaña.data.forEach((fila) => {

                /*Guardamos la fila junto con su pestaña*/
                unionFilas.push({

                    sheet: pestaña.sheet,

                    data: fila

                });

            });

        }


        let empresasGuardadas = 0;

        const errores = [];
        const idsImportados = [];
        let encabezadosIgnorados = 0;

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        //Recorremos todas las filas obtenidas
        for (let i = 0; i < unionFilas.length; i++) {

            const registro = unionFilas[i];

            const pestaña = registro.sheet;


            //Calculamos el número de fila dentro de su pestaña
            const numeroFila = unionFilas
                .slice(0, i + 1)
                .filter((fila) => fila.sheet === pestaña)
                .length;


            const fila = registro.data;


            //Comprobamos que la fila es un array
            if (!Array.isArray(fila)) {

                errores.push({
                    pestaña,
                    fila: numeroFila,
                    entidad: "Sin nombre",
                    error: "No se pudieron leer las columnas"
                });

                continue;

            }

            // Detectamos encabezados conocidos del Excel
            const primeraColumna = String(fila[0] ?? "").trim().toLowerCase();
            const segundaColumna = String(fila[1] ?? "").trim().toLowerCase();

            const esEncabezado =

                ["empresa", "nombre", "nombre empresa"].includes(primeraColumna) &&
                ["correos", "correo", "email", "emails"].includes(segundaColumna);

            // Si es una cabecera, no la importamos como empresa
            if (esEncabezado) {

                encabezadosIgnorados++;
                continue;

            }

            let nombreEmpresa = "";
            let nombreCorreos = "";


            //CASO 1: nombre y correos en columnas separadas
            if (fila.length >= 2) {

                nombreEmpresa = String(fila[0] ?? "").trim();
                nombreCorreos = String(fila[1] ?? "").trim();


                //CASO 2: nombre y correos juntos en una columna
            } else if (fila.length === 1) {

                const contenido = String(fila[0] ?? "");

                const posicionComa = contenido.indexOf(",");


                if (posicionComa !== -1) {

                    nombreEmpresa = contenido
                        .slice(0, posicionComa)
                        .trim();

                    nombreCorreos = contenido
                        .slice(posicionComa + 1)
                        .trim();

                } else {

                    nombreEmpresa = contenido.trim();

                }

            }


            //Validamos el nombre
            if (!nombreEmpresa) {

                errores.push({
                    pestaña,
                    fila: numeroFila,
                    entidad: "Sin nombre",
                    error: "La entidad no tiene nombre"
                });

                continue;

            }


            if (nombreEmpresa.length > 150) {

                errores.push({
                    pestaña,
                    fila: numeroFila,
                    entidad: nombreEmpresa,
                    error: "El nombre supera los 150 caracteres"
                });

                continue;

            }


            //Separamos los correos por comas o punto y coma
            const listaCorreos = nombreCorreos
                .split(/[,;]/)
                .map((correo) => correo.trim())
                .filter((correo) => correo !== "");


            //Conservamos únicamente los correos válidos
            const correosValidos = listaCorreos.filter(
                (correo) =>
                    formatoEmail.test(correo) &&
                    correo.length <= 255
            );


            if (correosValidos.length === 0) {

                errores.push({
                    pestaña,
                    fila: numeroFila,
                    entidad: nombreEmpresa,
                    error: "La entidad no tiene correos válidos"
                });

                continue;

            }


            //Guardamos como máximo cinco correos
            const cincoCorreos = correosValidos.slice(0, 5);

            const email1 = cincoCorreos[0] ?? null;
            const email2 = cincoCorreos[1] ?? null;
            const email3 = cincoCorreos[2] ?? null;
            const email4 = cincoCorreos[3] ?? null;
            const email5 = cincoCorreos[4] ?? null;


            //Guardamos la entidad en PostgreSQL
            try {

                const empresaGuardada =
                    await entidadModel.createEntidad(
                        nombreEmpresa,
                        "",
                        email1,
                        email2,
                        null,
                        null,
                        true,
                        "empresa",
                        email3,
                        email4,
                        email5
                    );


                idsImportados.push(
                    empresaGuardada.id_entidad
                );

                empresasGuardadas++;

            } catch (error) {

                console.error(
                    "Error al guardar la empresa:",
                    nombreEmpresa,
                    error
                );


                errores.push({
                    pestaña,
                    fila: numeroFila,
                    entidad: nombreEmpresa,
                    error: error.code === "23505"
                        ? "Esta entidad ya está registrada"
                        : "Error al guardar la entidad"
                });

            }

        }


        //Devolvemos los resultados al frontend
        return res.json({

            mensaje: "Importación de Excel finalizada",
            totalProcesados: unionFilas.length - encabezadosIgnorados,
            correctos: empresasGuardadas,
            incorrectos: errores.length,
            errores,
            idsImportados

        });


    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Error al importar el archivo de Excel"
        });

    }

};


//==================================================
// 8. EXPORTAR LAS FUNCIONES
//==================================================

module.exports = {

    getEntidades,
    getEntidadById,
    createEntidad,
    updateEntidad,
    updateEstadoEntidad,
    importarArchivoCsv,
    importarArchivoExcel

};