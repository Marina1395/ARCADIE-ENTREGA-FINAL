import { useState } from "react";

function ImportarColegios() {

  // ===== ESTADOS =====

  const [nombreCampana, setNombreCampana] = useState("");

  const [archivoCsv, setArchivoCsv] = useState(null);
  const [archivoExcel, setArchivoExcel] = useState(null);

  const [empresasPrevias, setEmpresasPrevias] = useState([]);
  const [filasExcluidas, setFilasExcluidas] = useState([]);

  const [mostrarVistaPrevia, setMostrarVistaPrevia] = useState(false);
  const [tipoArchivoActivo, setTipoArchivoActivo] = useState(null);

  const [resultado, setResultado] = useState(null);
  const [tipoResultado, setTipoResultado] = useState("");

  const [importando, setImportando] = useState(false);
  const [importacionConfirmada, setImportacionConfirmada] = useState(false);

  // Permiten limpiar también el selector de archivos del navegador
  const [versionCsv, setVersionCsv] = useState(0);
  const [versionExcel, setVersionExcel] = useState(0);


  // ===== FUNCIONES AUXILIARES =====

  const obtenerIdFila = (empresa) => {
    return JSON.stringify([
      empresa.hoja,
      empresa.numeroFila
    ]);
  };

  const normalizarEmail = (email) => {
    return String(email ?? "").trim().toLowerCase();
  };

  const emailValido = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };


  // ===== LIMPIAR PREVISUALIZACIÓN =====

  const limpiarPrevisualizacion = () => {

    setResultado(null);
    setTipoResultado("");

    setMostrarVistaPrevia(false);
    setEmpresasPrevias([]);
    setFilasExcluidas([]);

    setImportacionConfirmada(false);
    setTipoArchivoActivo(null);
    setNombreCampana("");

  };


  // ===== QUITAR ARCHIVO SELECCIONADO =====

  const quitarArchivo = (tipo) => {

    if (importando) {
      return;
    }

    if (tipo === "csv") {

      setArchivoCsv(null);

      // Reinicia el input para poder elegir otro CSV
      setVersionCsv((anterior) => anterior + 1);

    } else {

      setArchivoExcel(null);

      // Reinicia el input para poder elegir otro Excel
      setVersionExcel((anterior) => anterior + 1);

    }

    // Solo cerramos la previsualización si pertenece
    // al archivo que estamos quitando.
    if (tipoArchivoActivo === tipo) {
      limpiarPrevisualizacion();
    }

  };


  // ===== PREVISUALIZAR CSV O EXCEL =====

  const previsualizarArchivo = async (tipo) => {

    if (importando) {
      return;
    }

    const archivo =
      tipo === "csv" ? archivoCsv : archivoExcel;

    if (!archivo) {

      alert(
        tipo === "csv"
          ? "Selecciona primero un archivo CSV"
          : "Selecciona primero un archivo Excel"
      );

      return;
    }

    const datos = new FormData();

    datos.append("archivo", archivo);

    const ruta =
      tipo === "csv"
        ? "http://localhost:3000/campanas/previsualizar-csv"
        : "http://localhost:3000/campanas/previsualizar";

    setImportando(true);

    limpiarPrevisualizacion();

    try {

      const respuesta = await fetch(ruta, {
        method: "POST",
        body: datos
      });

      const datosResultado = await respuesta.json();

      if (!respuesta.ok) {

        throw new Error(
          datosResultado.error ||
          "Error al previsualizar el archivo"
        );

      }

      if (!Array.isArray(datosResultado.empresas)) {

        throw new Error(
          "El backend no ha devuelto una lista válida"
        );

      }

      setEmpresasPrevias(datosResultado.empresas);

      setTipoArchivoActivo(tipo);

      setMostrarVistaPrevia(true);

    } catch (error) {

      console.error(error);

      alert(error.message);

    } finally {

      setImportando(false);

    }

  };


  // ===== SELECCIONAR O EXCLUIR ENTIDADES =====

  const cambiarSeleccionFila = (empresa) => {

    const idFila = obtenerIdFila(empresa);

    setFilasExcluidas((anteriores) => {

      if (anteriores.includes(idFila)) {

        return anteriores.filter(
          (id) => id !== idFila
        );

      }

      return [...anteriores, idFila];

    });

  };


  // ===== ENTIDADES SELECCIONADAS =====

  const empresasSeleccionadas = empresasPrevias.filter(
    (empresa) =>
      !filasExcluidas.includes(obtenerIdFila(empresa))
  );


  // ===== VALIDACIONES =====

  const correosVistos = new Set();

  let duplicadosEnSeleccion = 0;
  let enviosAnterioresEnSeleccion = 0;
  let existentesEnBaseDatos = 0;

  let correosInvalidos = 0;
  let nombresInvalidos = 0;
  let tiposInvalidos = 0;

  empresasSeleccionadas.forEach((empresa) => {

    const email = normalizarEmail(empresa.email);
    const email2 = normalizarEmail(empresa.email2);

    // Correo principal obligatorio
    if (!emailValido(email) || email.length > 255) {
      correosInvalidos++;
    }

    // Correo secundario opcional
    if (
      email2 &&
      (!emailValido(email2) || email2.length > 255)
    ) {
      correosInvalidos++;
    }

    // Nombre obligatorio
    const nombre = String(
      empresa.nombre ?? ""
    ).trim();

    if (!nombre || nombre.length > 150) {
      nombresInvalidos++;
    }

    // Tipo de entidad
    const tipoEntidad = String(
      empresa.tipo_entidad ?? ""
    ).trim().toLowerCase();

    if (
      tipoEntidad !== "colegio" &&
      tipoEntidad !== "empresa"
    ) {
      tiposInvalidos++;
    }

    // Duplicados entre los correos seleccionados
    const correos = [email, email2].filter(Boolean);

    correos.forEach((correo) => {

      if (correosVistos.has(correo)) {
        duplicadosEnSeleccion++;
      }

      correosVistos.add(correo);

    });

    // Envíos anteriores
    if (empresa.registradoAnteriormente) {
      enviosAnterioresEnSeleccion++;
    }

    // Entidades ya existentes
    if (empresa.existeEnBaseDatos) {
      existentesEnBaseDatos++;
    }

  });


  // ===== COMPROBAR SI SE PUEDE IMPORTAR =====

  const hayProblemas =
    duplicadosEnSeleccion > 0 ||
    enviosAnterioresEnSeleccion > 0 ||
    existentesEnBaseDatos > 0 ||
    correosInvalidos > 0 ||
    nombresInvalidos > 0 ||
    tiposInvalidos > 0;


  // ===== CONTAR DIRECCIONES DE CORREO =====

  const totalDirecciones = empresasSeleccionadas.reduce(
    (total, empresa) => {

      const email = normalizarEmail(empresa.email);
      const email2 = normalizarEmail(empresa.email2);

      return (
        total +
        (email ? 1 : 0) +
        (email2 ? 1 : 0)
      );

    },
    0
  );


  // ===== CONFIRMAR IMPORTACIÓN =====

  const confirmarImportacion = async () => {

    if (importando || importacionConfirmada) {
      return;
    }

    if (empresasSeleccionadas.length === 0) {

      alert("Selecciona al menos una entidad");

      return;
    }

    if (!nombreCampana.trim()) {

      alert("Introduce un nombre para la campaña");

      return;
    }

    if (nombreCampana.trim().length > 150) {

      alert(
        "El nombre de la campaña no puede superar los 150 caracteres"
      );

      return;
    }

    if (hayProblemas) {

      alert(
        "Hay entidades con duplicados o datos incorrectos. " +
        "Revísalas antes de continuar."
      );

      return;
    }

    // Confirmación antes de guardar en PostgreSQL
    const autorizado = window.confirm(
      `¿Confirmas que quieres guardar ` +
      `${empresasSeleccionadas.length} entidades ` +
      `con ${totalDirecciones} direcciones de correo ` +
      `en PostgreSQL?\n\n` +
      `No se enviará ningún correo.`
    );

    if (!autorizado) {
      return;
    }

    setImportando(true);
    setResultado(null);

    try {

      const empresasParaImportar =
        empresasSeleccionadas.map((empresa) => ({

          nombre: empresa.nombre,
          email: empresa.email,
          email2: empresa.email2 || "",
          tipo_entidad: empresa.tipo_entidad,
          hoja: empresa.hoja,
          numeroFila: empresa.numeroFila

        }));

      const respuesta = await fetch(
        "http://localhost:3000/campanas/confirmar-importacion",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            nombreCampana: nombreCampana.trim(),
            empresas: empresasParaImportar
          })
        }
      );

      const datosResultado = await respuesta.json();

      if (!respuesta.ok) {

        if (datosResultado.errores?.length > 0) {

          setResultado(datosResultado);

          setTipoResultado(tipoArchivoActivo);

        }

        throw new Error(
          datosResultado.error ||
          "No se han podido importar las entidades"
        );

      }

      // Guardar resultado
      setResultado(datosResultado);

      setTipoResultado(tipoArchivoActivo);

      // Evitar importaciones repetidas
      setImportacionConfirmada(true);

      // Guardar IDs importados
      if (Array.isArray(datosResultado.idsImportados)) {

        localStorage.setItem(
          "ultimaImportacionEmpresas",
          JSON.stringify(datosResultado.idsImportados)
        );

      }

      alert(
        `Importación completada.\n` +
        `Entidades guardadas: ${datosResultado.correctos}\n` +
        `No se ha enviado ningún correo.`
      );

    } catch (error) {

      console.error(error);

      alert(error.message);

    } finally {

      setImportando(false);

    }

  };


  // ===== IDENTIFICAR PROBLEMAS DE CADA FILA =====

  const obtenerProblemasFila = (empresa) => {

    const problemas = [];

    if (empresa.duplicadoEnExcel) {
      problemas.push("Duplicado en el archivo");
    }

    if (empresa.registradoAnteriormente) {
      problemas.push("Envío anterior");
    }

    if (empresa.existeEnBaseDatos) {
      problemas.push("Ya existe en PostgreSQL");
    }

    if (empresa.datosValidos === false) {
      problemas.push("Datos incorrectos");
    }

    return problemas;

  };


  // ===== MOSTRAR RESULTADO DE IMPORTACIÓN =====

  const renderizarResultado = (tipo) => {

    if (
      !resultado ||
      tipoArchivoActivo !== tipo ||
      tipoResultado !== tipo
    ) {
      return null;
    }

    return (

      <section className="arcadie-import-resultado">

        <h4>
          Resultado de la importación {tipo.toUpperCase()}
        </h4>

        <div className="arcadie-import-metricas">

          <div>
            <strong>
              {resultado.totalProcesados ?? "—"}
            </strong>
            <span>Procesados</span>
          </div>

          <div>
            <strong>
              {resultado.correctos ?? 0}
            </strong>
            <span>Correctos</span>
          </div>

          <div>
            <strong>
              {resultado.incorrectos ?? 0}
            </strong>
            <span>Incorrectos</span>
          </div>

        </div>

        {resultado.errores?.length > 0 && (

          <div className="arcadie-import-aviso error">

            <strong>Registros no importados</strong>

            {resultado.errores.map((error, index) => (

              <p key={index}>

                Fila {error.fila ?? "desconocida"}

                {error.pestaña
                  ? ` (${error.pestaña})`
                  : ""}

                {" — "}

                {error.entidad ||
                  error.empresa ||
                  error.colegio ||
                  error.nombre ||
                  "Registro"}

                {": "}

                {Array.isArray(error.errores)
                  ? error.errores.join(", ")
                  : error.errores ||
                  error.error ||
                  error.motivo ||
                  "No se ha podido importar"}

              </p>

            ))}

          </div>

        )}

      </section>

    );

  };


  // ===== PREVISUALIZACIÓN DE ENTIDADES =====

  const renderizarVistaPrevia = (tipo) => {

    if (
      !mostrarVistaPrevia ||
      tipoArchivoActivo !== tipo
    ) {
      return null;
    }

    return (

      <section className="arcadie-import-preview">

        {/* CABECERA */}

        <div className="arcadie-import-preview-cabecera">

          <div>

            <span className="arcadie-import-eyebrow">
              PASO 2 · REVISIÓN
            </span>

            <h3>
              Revisar entidades del {tipo.toUpperCase()}
            </h3>

            <p>
              Comprueba los datos y desmarca los registros
              que no quieras importar.
            </p>

          </div>

          <span className="arcadie-import-formato">
            {tipo.toUpperCase()}
          </span>

        </div>


        {/* NOMBRE DE CAMPAÑA */}

        <div className="arcadie-import-campo">

          <label htmlFor={`nombreCampana-${tipo}`}>
            Nombre de la campaña
          </label>

          <input
            id={`nombreCampana-${tipo}`}
            type="text"
            maxLength={150}
            placeholder="Ejemplo: Campaña Colegios Madrid Arcadie"
            value={nombreCampana}
            onChange={(e) =>
              setNombreCampana(e.target.value)
            }
            disabled={
              importando ||
              importacionConfirmada
            }
          />

        </div>


        {/* RESUMEN */}

        <div className="arcadie-import-metricas">

          <div>
            <strong>
              {empresasPrevias.length}
            </strong>
            <span>Total de filas</span>
          </div>

          <div>
            <strong>
              {empresasSeleccionadas.length}
            </strong>
            <span>Seleccionadas</span>
          </div>

          <div>
            <strong>
              {filasExcluidas.length}
            </strong>
            <span>Excluidas</span>
          </div>

          <div>
            <strong>
              {totalDirecciones}
            </strong>
            <span>Direcciones de correo</span>
          </div>

        </div>


        {/* VALIDACIONES */}

        <div className="arcadie-import-validaciones">

          <h4>Comprobaciones de la selección</h4>

          <div>
            <span>Duplicados en la selección</span>
            <strong>{duplicadosEnSeleccion}</strong>
          </div>

          <div>
            <span>Envíos anteriores registrados</span>
            <strong>{enviosAnterioresEnSeleccion}</strong>
          </div>

          <div>
            <span>Entidades existentes en PostgreSQL</span>
            <strong>{existentesEnBaseDatos}</strong>
          </div>

          <div>
            <span>Correos incorrectos</span>
            <strong>{correosInvalidos}</strong>
          </div>

          <div>
            <span>Nombres incorrectos</span>
            <strong>{nombresInvalidos}</strong>
          </div>

          <div>
            <span>Tipos incorrectos</span>
            <strong>{tiposInvalidos}</strong>
          </div>

        </div>


        {/* TABLA DE ENTIDADES */}

        <div className="arcadie-import-tabla-titulo">

          <h4>Entidades del archivo</h4>

          <span>
            {empresasSeleccionadas.length} de{" "}
            {empresasPrevias.length} seleccionadas
          </span>

        </div>

        <div className="arcadie-import-tabla-scroll">

          <table className="arcadie-import-tabla">

            <thead>

              <tr>
                <th>Importar</th>
                <th>Entidad</th>
                <th>Correo electrónico</th>
                <th>Tipo</th>
                <th>Estado</th>
              </tr>

            </thead>

            <tbody>

              {empresasPrevias.map((empresa) => {

                const idFila = obtenerIdFila(empresa);

                const seleccionada =
                  !filasExcluidas.includes(idFila);

                const problemas =
                  obtenerProblemasFila(empresa);

                return (

                  <tr
                    key={idFila}
                    className={
                      !seleccionada
                        ? "arcadie-import-excluida"
                        : ""
                    }
                  >

                    <td>

                      <input
                        type="checkbox"
                        aria-label={
                          `Seleccionar fila ${empresa.numeroFila}: ` +
                          `${empresa.nombre || "Sin nombre"}`
                        }
                        checked={seleccionada}
                        disabled={
                          importando ||
                          importacionConfirmada
                        }
                        onChange={() =>
                          cambiarSeleccionFila(empresa)
                        }
                      />

                    </td>

                    <td>

                      <strong>
                        {empresa.nombre || "Sin nombre"}
                      </strong>

                      <small>

                        Fila {empresa.numeroFila}

                        {empresa.hoja &&
                          empresa.hoja !== "CSV"
                          ? ` · ${empresa.hoja}`
                          : ""}

                      </small>

                    </td>

                    <td className="arcadie-import-correo">

                      {empresa.email || "Sin correo"}

                      {empresa.email2 && (

                        <small>
                          Segundo: {empresa.email2}
                        </small>

                      )}

                    </td>

                    <td>
                      {empresa.tipo_entidad ||
                        "Sin especificar"}
                    </td>

                    <td>

                      {problemas.length > 0 ? (

                        problemas.map((problema) => (

                          <span
                            className="arcadie-import-etiqueta error"
                            key={problema}
                          >
                            {problema}
                          </span>

                        ))

                      ) : (

                        <span className="arcadie-import-etiqueta ok">
                          Sin incidencias
                        </span>

                      )}

                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        </div>


        {/* BOTONES DE CONFIRMACIÓN Y CANCELACIÓN */}

        {importacionConfirmada ? (

          <div
            className="arcadie-import-aviso ok"
            role="status"
          >

            <strong>
              Importación confirmada correctamente.
            </strong>

            {" "}No se ha enviado ningún correo.

            <button
              className="arcadie-import-btn secundario"
              type="button"
              onClick={limpiarPrevisualizacion}
            >
              Cerrar y comenzar otra importación
            </button>

          </div>

        ) : (

          <div className="arcadie-import-acciones">

            <div
              className={
                `arcadie-import-aviso ${hayProblemas ? "error" : "ok"
                }`
              }
            >

              {empresasPrevias.length === 0
                ? "No se han encontrado entidades en el archivo. Comprueba que contiene datos antes de continuar."
                : empresasSeleccionadas.length === 0
                  ? "No hay entidades seleccionadas. Selecciona al menos una para continuar."
                  : hayProblemas
                    ? "Revisa los duplicados o datos incorrectos antes de continuar."
                    : "La selección no presenta incidencias. Se guardarán únicamente las entidades seleccionadas."}

            </div>

            <div className="arcadie-import-botones">

              <button
                className="arcadie-import-btn secundario"
                type="button"
                onClick={limpiarPrevisualizacion}
                disabled={importando}
              >
                Cancelar importación
              </button>

              <button
                className="arcadie-import-btn primario"
                type="button"
                onClick={confirmarImportacion}
                disabled={
                  importando ||
                  hayProblemas ||
                  empresasSeleccionadas.length === 0
                }
              >

                {importando
                  ? "Guardando..."
                  : `Confirmar importación de ${empresasSeleccionadas.length} entidades`}

              </button>

            </div>

          </div>

        )}

      </section>

    );

  };



  // ===== TARJETA CSV O EXCEL =====

  const renderizarArchivo = (tipo) => {
    const esCsv = tipo === "csv";
    const archivo = esCsv ? archivoCsv : archivoExcel;
    const versionInput = esCsv ? versionCsv : versionExcel;

    const seleccionarArchivo = (nuevoArchivo) => {
      if (importando) return;

      if (nuevoArchivo) {
        const extensionCorrecta = esCsv
          ? /\.csv$/i.test(nuevoArchivo.name)
          : /\.xlsx$/i.test(nuevoArchivo.name);

        if (!extensionCorrecta) {
          alert(
            esCsv
              ? "Selecciona un archivo CSV (.csv)"
              : "Selecciona un archivo Excel (.xlsx)"
          );
          return;
        }
      }

      if (esCsv) {
        setArchivoCsv(nuevoArchivo);
      } else {
        setArchivoExcel(nuevoArchivo);
      }

      limpiarPrevisualizacion();
    };

    return (
      <section
        className="arcadie-import-bloque arcadie-import-tarjeta"
        key={tipo}
      >
        <div className="arcadie-import-tarjeta-cabecera">
          <div className="arcadie-import-tarjeta-icono">
            {esCsv ? "CSV" : "XLSX"}
          </div>

          <div>
            <h3>
              Importar desde {esCsv ? "CSV" : "Excel"}
            </h3>

            <p>
              Selecciona un archivo {esCsv ? ".csv" : ".xlsx"}
              {" "}para revisar las entidades.
            </p>
          </div>
        </div>

        <div className="arcadie-import-tarjeta-cuerpo">
          <label className="arcadie-import-etiqueta-campo">
            Selecciona un archivo (
            {esCsv ? "CSV" : "Excel"}
            ):
          </label>

          <div
            className="arcadie-import-zona-carga"
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();

              if (importando) return;

              const nuevoArchivo =
                e.dataTransfer.files[0] || null;

              seleccionarArchivo(nuevoArchivo);
            }}
          >
            <svg
              className="arcadie-import-upload-icono"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 16V3" />
              <path d="m6 9 6-6 6 6" />
              <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>

            <strong>
              Arrastra aquí tu archivo
            </strong>

            <span>
              o haz clic para seleccionarlo
            </span>

            <small>
              Formato permitido: {esCsv ? ".csv" : ".xlsx"}
            </small>

            <input
              key={`${tipo}-${versionInput}`}
              type="file"
              accept={esCsv ? ".csv" : ".xlsx"}
              aria-label={`Seleccionar archivo ${tipo}`}
              disabled={importando}
              onChange={(e) => {
                const nuevoArchivo =
                  e.target.files[0] || null;

                seleccionarArchivo(nuevoArchivo);
              }}
            />
          </div>

          {archivo && (
            <div className="arcadie-import-archivo-seleccionado">
              <span className="arcadie-import-nombre-archivo">
                Archivo seleccionado: {archivo.name}
              </span>

              <button
                type="button"
                className="arcadie-import-quitar-archivo"
                title="Quitar archivo"
                aria-label={`Quitar archivo ${archivo.name}`}
                disabled={importando}
                onClick={() => quitarArchivo(tipo)}
              >
                ✕
              </button>
            </div>
          )}

          <button
            className="arcadie-import-btn primario arcadie-import-boton-grande"
            type="button"
            onClick={() => previsualizarArchivo(tipo)}
            disabled={importando || !archivo}
          >
            {importando
              ? "Procesando..."
              : `Previsualizar ${tipo.toUpperCase()}`}
          </button>
        </div>

        {renderizarVistaPrevia(tipo)}
        {renderizarResultado(tipo)}
      </section>
    );
  };

  // ===== PANTALLA PRINCIPAL =====

  return (
    <div className="importar-container arcadie-importacion">
      <div className="arcadie-import-encabezado arcadie-import-encabezado-nuevo">
        <div className="arcadie-import-icono-principal">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m6 9 6 6 6-6" />
            <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
          </svg>
        </div>

        <div>
          <h2>Importar entidades</h2>
          <p>
            Importa colegios o empresas desde un archivo
            Excel o CSV.
          </p>
          <small>
            Revisa los datos antes de guardarlos.
            Esta pantalla no envía correos.
          </small>
        </div>
      </div>

      {renderizarArchivo("csv")}
      {renderizarArchivo("excel")}

      {importando && (
        <p
          className="arcadie-import-procesando"
          role="status"
        >
          Procesando, espera un momento...
        </p>
      )}
    </div>
  );
}

export default ImportarColegios;


