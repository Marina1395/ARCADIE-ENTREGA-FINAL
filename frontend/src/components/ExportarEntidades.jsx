import { useState } from "react";

function ExportarEntidades() {

    // Guardamos qué tipo de entidad selecciona el usuario
    const [tipoEntidad, setTipoEntidad] = useState("todas");


    // Guardamos el estado que selecciona el usuario
    const [filtroEstado, setFiltroEstado] = useState("todos");


    //======OBTENER ENTIDADES PARA EXPORTAR======//
    const exportarEntidades = async () => {

        try {

            // Pedimos todas las entidades al backend
            const respuesta = await fetch("/api/entidades");

            // Comprobamos si la petición ha funcionado
            if (!respuesta.ok) {
                throw new Error("No se pudieron obtener las entidades");
            }

            // Convertimos la respuesta JSON en datos de JavaScript
            const entidades = await respuesta.json();
            // Filtramos según la opción seleccionada
            let entidadesFiltradas;

            if (tipoEntidad === "ultima_importacion") {

                // Recuperamos los IDs guardados al importar el Excel
                const idsImportados = JSON.parse(
                    localStorage.getItem("ultimaImportacionEmpresas") || "[]"
                );

                // Seleccionamos únicamente las empresas de esa importación
                entidadesFiltradas = entidades.filter(
                    (entidad) => idsImportados.includes(entidad.id_entidad)
                );

            } else {

                // Mantenemos las opciones que ya funcionaban
                entidadesFiltradas = tipoEntidad === "todas"
                    ? entidades
                    : entidades.filter(
                        (entidad) => entidad.tipo_entidad === tipoEntidad
                    );
            }


            //====== FILTRAMOS LAS ENTIDADES SEGÚN SU ESTADO ======//

            if (filtroEstado === "activos") {

                entidadesFiltradas = entidadesFiltradas.filter(
                    (entidad) => entidad.estado === true
                );

            } else if (filtroEstado === "inactivos") {

                entidadesFiltradas = entidadesFiltradas.filter(
                    (entidad) => entidad.estado === false
                );

            }




            // Evitamos descargar un archivo vacío
            if (entidadesFiltradas.length === 0) {

                alert("No hay entidades para exportar con esta selección");
                return;
            }

            console.log("Entidades para exportar:", entidadesFiltradas);




            /*----Columnas que tendrá nuestro archivo----*/
            const columnas = [
                "id_entidad",
                "nombre",
                "tipo_entidad",
                "direccion",
                "email1",
                "email2",
                "email3",
                "email4",
                "email5",
                "telefono",
                "otra_informacion",
                "estado"
            ];

            // Convertimos cada entidad en una fila del CSV
            const filas = entidadesFiltradas.map((entidad) =>
                columnas.map((columna) => {

                    const valor = entidad[columna] ?? "";

                    /*----Proteger el CSV frente a formulas maliciosas----*/

                    const valorSeguro = /^[\s\uFEFF]*[=+\-@]/.test(valor)

                        ? `\t${valor}`
                        : valor;



                    /*----Protegemos comillas y separadores----*/
                    return `"${String(valor).replace(/"/g, '""')}"`;

                }).join(";")
            );

            // Unimos los encabezados y las filas
            const contenidoCSV = [
                columnas.join(";"),
                ...filas
            ].join("\r\n");

            // Creamos el archivo CSV
            const archivo = new Blob(
                ["\uFEFF" + contenidoCSV],
                { type: "text/csv;charset=utf-8;" }
            );

            // Generamos un enlace temporal de descarga
            const url = URL.createObjectURL(archivo);

            const enlace = document.createElement("a");
            enlace.href = url;
            enlace.download = `entidades_${tipoEntidad}.csv`;

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            URL.revokeObjectURL(url);


        } catch (error) {

            console.error("Error al preparar la exportación:", error);

        }
    };



    return (

        <div className="exportar-container">


            <div className="exportar-encabezado">
                <div className="exportar-icono">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M15 3h6v6" />
                        <path d="M10 14 21 3" />
                        <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6" />
                    </svg>
                </div>

                <h2>Exportar entidades</h2>
            </div>


            <p>Selecciona qué entidades quieres exportar:</p>

            <select
                value={tipoEntidad}
                onChange={(e) => setTipoEntidad(e.target.value)}
            >
                <option value="todas">Todas las entidades</option>
                <option value="colegio">Solo colegios</option>
                <option value="empresa">Solo empresas</option>
                <option value="ultima_importacion">

                    Última importación de empresas

                </option>
            </select>



            {/*====== FILTRAR POR ESTADO ======*/}
            <p>Selecciona el estado de las entidades:</p>

            <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
            >
                <option value="todos">Todas (activas e inactivas)</option>
                <option value="activos">Solo activas</option>
                <option value="inactivos">Solo inactivas</option>

            </select>



            {/*======EXPORTAR EN FORMATO CSV======*/}
            <p>El archivo se descargará en formato CSV.</p>

            <button type="button" onClick={exportarEntidades}>

                Exportar entidades
            </button>

        </div>
    );
}

export default ExportarEntidades;