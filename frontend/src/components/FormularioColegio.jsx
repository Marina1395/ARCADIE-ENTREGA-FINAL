import { useState } from "react";

function FormularioColegio({ onColegioCreado }) {

    //1.=====GUARDAMOS LOS DATOS DEL FORMULARIO=====//
    const [nombre, setNombre] = useState("");
    const [direccion, setDireccion] = useState("");
    const [email1, setEmail1] = useState("");
    const [estado, setEstado] = useState(true);
    const [tipoEntidad, setTipoEntidad] = useState("colegio");

    //Guardamos el mensaje que verá el usuario
    const [mensaje, setMensaje] = useState("");

    //Guardamos si el mensaje es de éxito o de error
    const [tipoMensaje, setTipoMensaje] = useState("");


    //2.=====FUNCIÓN PARA GUARDAR UNA NUEVA ENTIDAD=====//
    const guardarColegio = async (e) => {

        //Evitamos que se recargue la página
        e.preventDefault();

        //Creamos un objeto con los datos del formulario
        const nuevaEntidad = {
            nombre: nombre,
            direccion: direccion,
            email1: email1,
            estado: estado,
            tipo_entidad: tipoEntidad
        };

        //Limpiamos los mensajes anteriores
        setMensaje("");
        setTipoMensaje("");

        try {

            //Enviamos los datos al backend
            const respuesta = await fetch("/api/entidades", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(nuevaEntidad)

            });

            //Convertimos la respuesta a datos de JavaScript
            const datos = await respuesta.json();


            //3.=====SI LA ENTIDAD SE HA CREADO CORRECTAMENTE=====//
            if (respuesta.ok) {

                setMensaje("¡Entidad creada con éxito!");
                setTipoMensaje("exito");

                //Limpiamos los campos del formulario
                setNombre("");
                setDireccion("");
                setEmail1("");
                setEstado(true);
                setTipoEntidad("colegio");

                //Avisamos al componente padre
                if (onColegioCreado) {
                    onColegioCreado();
                }

            } else {

                //Si el backend devuelve un error
                setMensaje(datos.error || "No se ha podido crear la entidad");
                setTipoMensaje("error");

            }

        } catch (error) {

            //Si falla la conexión con el backend
            console.error(error);

            setMensaje("Error de conexión con el servidor");
            setTipoMensaje("error");

        }

    };


    //4.=====MOSTRAMOS EL FORMULARIO=====//
    return (

        <div className="formulario-container">

            {/*==============ENCABEZADO DEL FORMULARIO===========*/}
            <div className="formulario-encabezado">

                <div className="formulario-icono">

                    <svg

                        xmlns="http://www.w3.org/2000/svg"
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
                        <path d="M6 12H4a2 2 0 0 0-2 2v8" />
                        <path d="M18 9h2a2 2 0 0 1 2 2v11" />
                        <path d="M10 6h4" />
                        <path d="M10 10h4" />
                        <path d="M10 14h4" />
                        <path d="M10 18h4" />
                        <path d="M2 22h20" />

                    </svg>

                </div>



                <div className="formulario-encabezado-texto">

                    <h2>Nueva entidad</h2>

                    <p style={{
                        fontSize: "20px",
                        fontWeight: 400,
                        lineHeight: 1.5,
                        color: "#667085"
                    }}>
                        Añade un nuevo colegio o empresa al sistema
                    </p>

                </div>

            </div>

            <form

                className="formulario-colegio"
                onSubmit={guardarColegio}

            >

                {/*=====TIPO DE ENTIDAD=====*/}
                <div className="campo-formulario">

                    <label>Tipo entidad:</label>

                    <select
                        value={tipoEntidad}
                        onChange={(e) => setTipoEntidad(e.target.value)}
                    >
                        <option value="colegio">Colegio</option>
                        <option value="empresa">Empresa</option>
                    </select>

                </div>



                {/*=====NOMBRE=====*/}
                <div className="campo-formulario">

                    <label>Nombre:</label>

                    <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />

                </div>


                {/*=====DIRECCIÓN=====*/}
                <div className="campo-formulario">

                    <label>Dirección:</label>

                    <input
                        type="text"
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        required
                    />

                </div>


                {/*=====EMAIL=====*/}
                <div className="campo-formulario">

                    <label>Email:</label>

                    <input
                        type="email"
                        value={email1}
                        onChange={(e) => setEmail1(e.target.value)}
                        required
                    />

                </div>


                {/*=====ESTADO=====*/}
                <div className="campo-formulario">

                    <label>Estado:</label>

                    <select
                        value={String(estado)}
                        onChange={(e) => setEstado(e.target.value === "true")}
                    >
                        <option value="true">Activo</option>
                        <option value="false">Inactivo</option>
                    </select>

                </div>


                {/*=====BOTÓN PARA CREAR LA ENTIDAD=====*/}
                <button type="submit" className="btn-crear-entidad">

                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 8v8" />
                        <path d="M8 12h8" />
                    </svg>

                    <span>Crear nueva entidad</span>

                </button>

                {/*=====MENSAJE PARA EL USUARIO=====*/}
                {mensaje && (

                    <p
                        style={{
                            color: tipoMensaje === "exito" ? "green" : "red",
                            fontWeight: "bold",
                            textAlign: "center",
                            marginTop: "15px"
                        }}
                    >
                        {mensaje}
                    </p>

                )}

            </form>

        </div>

    );

}

export default FormularioColegio;