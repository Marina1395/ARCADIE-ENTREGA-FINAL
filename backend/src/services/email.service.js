//Cargamos las variables de entorno del archivo .env
require("dotenv").config();



//=====IMPORTAMOS NODEMAILER=====/
const nodemailer = require("nodemailer");


//=====IMPORTAMOS FS PARA PODER LEER ARCHIVOS=====//
const fs = require("fs");




//=====IMPORTAREMOS PATH PARA INDICAR DONDE ESTÁ NUESTRA PLANTILLA=====//
const path = require("path");




//=====INDICAREMOS DONDE SE ENCUENTRA LA PLANTILLA HTML DEFINITIVA QUE NOS INDIQUEN====//
const rutaPlantilla = path.join(

    __dirname,

   
    "../templates/arcadie_email_empresas_v1.html"
);



//====LEEMOS EL CONTENIDO DE LA PLANTILLA HTML=====//
const plantillaHTML = fs.readFileSync(

    rutaPlantilla,
    "utf8"
);



//=====INDICAMOS  DÓNDE ESTÁ EL PIE DE BAJA=====//
const rutaFooter = path.join(

    __dirname,
    "../templates/footer.html"

);


//=====LEEMOS EL CONTENIDO DEL PIE DE BAJA=====//
const footerHTML = fs.readFileSync(

    rutaFooter,
    "utf-8"

);



//=====CREAMOS LA CONEXIÓN QUE USARÁ NODEMAILER PARA ENVIAR CORREOS=====//
const transporter = nodemailer.createTransport({

    /*Servidor de correo*/
    host: process.env.EMAIL_HOST,

    /*Puerto del servidor*/
    port: Number(process.env.EMAIL_PORT),

    /*Usamos STARTTLS con el puerto 587*/
    secure: false,
    requireTLS: true,

    /*Datos para iniciar sesión en la cuenta de correo*/
    auth: {

        //Usuario guardado en .env
        user: process.env.EMAIL_USER,

        //Contraseña guardada en .env
        pass: process.env.EMAIL_PASSWORD

    }


});



//=====COMPROBAMOS QUE PODEMOS CONECTARNOS AL SERVIDOR DE CORREO=====//
const verificarConexion = async () => {


    try {

        await transporter.verify();

        console.log("La conexión con el servidor de correo es correcta");

    } catch (error) {

        console.error("Error al enviar el correo:", error);

        throw error;

    }

};




//=====PERSONALIZAMOS LOS DATOS DE LA PLANTILLA=====//

const personalizarPlantilla = (

    html,
    nombreEntidad,
    ciudad,
    asunto

) => {

    let htmlPersonalizado = html.replaceAll(

        "[NOMBRE]",
        nombreEntidad

    );



    htmlPersonalizado = htmlPersonalizado.replaceAll(

        "{{CIUDAD}}",
        ciudad

    );
    

    htmlPersonalizado = htmlPersonalizado.replaceAll(

        "{{ASUNTO}}",
        asunto

    );


    htmlPersonalizado = htmlPersonalizado.replaceAll(

        "{{ENLACE_BOTON}}",
        "#"

    );

    htmlPersonalizado = htmlPersonalizado.replaceAll(

        "{{ENLACE_BAJA}}",
        "mailto:infomadrid1@arcadiecollege.com?subject=Solicitud%20de%20baja"
    );

    return htmlPersonalizado;

};



//=====FUNCIÓN PARA AÑADIR PIE DE BAJA AL CORREO=====//
const agregarFooter = (html) => {

    return html.replace(

        "</body>",
        `${footerHTML}</body>`

    );

};




//=====FUNCIÓN PARA ENVIAR UN CORREO======//
const enviarEmail = async (destinatario, asunto, contenidoHTML) => {

    try {


        const resultado = await transporter.sendMail({

            // Dirección desde la que enviamos
            from: process.env.EMAIL_USER,


            // Destinatario principal
            to: destinatario,


            //Copia oculta para revisar los correos de prueba   
            bcc: process.env.EMAIL_CC,

            // Asunto personalizado
            subject: asunto,

            // Contenido HTML del correo
            html: contenidoHTML,

            /*---Cabeceras solicitadas por Jaime nuevo feedback---*/
            headers: {

                /*Solicitamos confirmación de lectura*/
                "Disposition-Notification-To": "fundae@arcadiecollege.com",

                /* Permitimos solicitar la baja de los correos*/
                "List-Unsubscribe": "<mailto:fundae@arcadiecollege.com?subject=unsubscribe>"

            }

        });

        console.log("Correo enviado correctamente");


        return resultado;

    } catch (error) {

        console.error("Error al enviar el correo:", error);

        throw error;

    }

};




//======EXPORTAMOS LAS FUNCIONES DEL SERVICIO=====//
module.exports = {

    enviarEmail,
    personalizarPlantilla,
    agregarFooter,
    plantillaHTML,
    verificarConexion


};


