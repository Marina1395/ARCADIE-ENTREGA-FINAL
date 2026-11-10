import { useState } from 'react'
import './App.css'
import logoArcadie from './assets/logo-arcadie.svg'
import logoThePower from './assets/logo-thePower.avif'
import ListaColegios from './components/ListaColegios'
import FormularioColegio from './components/FormularioColegio'
import ImportarColegios from './components/ImportarColegios'
import GestionEmails from './components/GestionEmails'
import ExportarEntidades from './components/ExportarEntidades'


function App() {

  const [actualizarLista, setActualizarLista] = useState(false);

  const [pagina, setPagina] = useState("nuevo");

  return (

    <div className="app">

      {/*====== CABECERA ======*/}
      <header>



        {/*Incorporación de logos*/}
        <div className="logos">


          {/*---LOGO ARCADIE---*/}
          <img
            className="logo-arcadie"

            src={logoArcadie}

            alt="Arcadie College"

          />

          {/*---LOGO PROMETEO---*/}

          <img

            className="logo-thepower"

            src={logoThePower}

            alt="The PowerMBA"

          />

        </div>




        {/* ===== TÍTULO PRINCIPAL ===== */}
        <div className="cabecera-principal">

          <h1>Gestión de campañas de email</h1>

          <p>

            Administra entidades, importaciones y campañas
            desde un único lugar.
          </p>
          

        </div>




        {/*====== MENÚ ======*/}
        <nav>

          <button

            className={pagina === "nuevo" ? "nav-activo" : ""}
            onClick={() => setPagina("nuevo")}
            aria-current={pagina === "nuevo" ? "page" : undefined}
          >
            Nueva entidad

          </button>


          <button

            className={pagina === "importar" ? "nav-activo" : ""}
            onClick={() => setPagina("importar")}
            aria-current={pagina === "importar" ? "page" : undefined}
          >
            Importar entidades

          </button>


          <button

            className={pagina === "exportar" ? "nav-activo" : ""}
            onClick={() => setPagina("exportar")}
            aria-current={pagina === "exportar" ? "page" : undefined}

          >
            Exportar entidades

          </button>


          <button

            className={pagina === "lista" ? "nav-activo" : ""}
            onClick={() => setPagina("lista")}
            aria-current={pagina === "lista" ? "page" : undefined}
          >
            Lista de entidades

          </button>


          <button

            className={pagina === "emails" ? "nav-activo" : ""}
            onClick={() => setPagina("emails")}
            aria-current={pagina === "emails" ? "page" : undefined}

          >
            Gestión de emails

          </button>

        </nav>

      </header>


      {/*====== CONTENIDO PRINCIPAL ======*/}
      <main>

        {/*====== PÁGINA NUEVO COLEGIO ======*/}
        {pagina === "nuevo" && (

          <FormularioColegio
            onColegioCreado={() =>
              setActualizarLista(!actualizarLista)
            }
          />

        )}


        {/*====== PÁGINA IMPORTAR COLEGIOS ======*/}
        {pagina === "importar" && (

          <ImportarColegios />

        )}


        {/*====== PÁGINA EXPORTAR EMPRESAS ======*/}
        {pagina === "exportar" && (

          <ExportarEntidades />

        )}



        {/*====== PÁGINA LISTADO DE COLEGIOS ======*/}
        {pagina === "lista" && (

          <ListaColegios
            actualizarLista={actualizarLista}
          />

        )}



        {/*====== PÁGINA GESTIÓN DE EMAILS ======*/}
        {pagina === "emails" && (

          <GestionEmails />

        )}

      </main>


      {/*====== PIE DE PÁGINA ======*/}
      <footer>

        <p>© 2026 Arcadie College. Todos los derechos reservados.</p>

        <p>Desarrollado por Marina Martín Hacar</p>

        <p>Última edición: 5 de noviembre de 2026</p>

      </footer>

    </div>

  )

}

export default App