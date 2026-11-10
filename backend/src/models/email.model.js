
//1.======IMPORTAMOS CONEXIÓN CON BASE DE DATOS======//
const pool = require("../db/connection");



//2.=====FUNCIÓN OBTENER EMAILS======//
const getEmails = async() => {

    const result = await pool.query("SELECT * FROM email");

    return result.rows;

};




//3.======FUNCIÓN OBTENER EMAILS POR SU ID======//
const getEmailById = async(id_email) => {

    const result = await pool.query("SELECT * FROM email WHERE id_email=$1",
    [id_email]

    );

    return result.rows[0];
};




//4.=====FUNCIÓN CREAR EMAIL======//
const createEmail = async (
    
     nombre, 
     asunto_plantilla,
     cuerpo_html_plantilla,
     activo,
     usuario_creacion

    ) => {

    const result = await pool.query(

        `INSERT INTO email
         (nombre, asunto_plantilla, cuerpo_html_plantilla, activo, usuario_creacion)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,

         [nombre, asunto_plantilla, cuerpo_html_plantilla, activo, usuario_creacion]

    );

    return result.rows[0];

    };



//4.=====FUNCIÓN MODIFICAR EMAIL======//
const updateEmail = async (

    id_email,
    nombre,
    asunto_plantilla,
    cuerpo_html_plantilla

) => {

    const result = await pool.query(

        `UPDATE email
         SET nombre = $1,
             asunto_plantilla = $2,
             cuerpo_html_plantilla = $3
         WHERE id_email = $4
         RETURNING *`,

        [
            nombre,
            asunto_plantilla,
            cuerpo_html_plantilla,
            id_email
        ]

    );

    return result.rows[0];
    
};




//5.=====FUNCIÓN CAMBIAR ESTADO DEL EMAIL======//
const updateEstadoEmail = async (id_email, activo) => {

    const result = await pool.query(
    
        `UPDATE email
        SET activo = $1
        WHERE id_email = $2
        RETURNING *`,
        [activo, id_email]

    );

    return result.rows[0];
};




//=====FUNCIÓN PARA OBTENER EL HISTÓRICO DE UN EMAIL=====//
const getEnviosByEmail = async (id_email) => {

    const result = await pool.query(

        "SELECT * FROM email_envio WHERE id_email = $1",
        [id_email]
    );


    return result.rows;

};



//=====FUNCIÓN PARA OBTENER EL HISTÓRICO DE UN COLEGIO=====//
const getEnviosByColegio = async (id_colegio) => {

    const result = await pool.query(

        "SELECT * FROM email_envio WHERE id_colegio = $1",
        [id_colegio]

    );

    return result.rows;

};



//=====EXPORTAMOS LAS FUNCIONES=====//
module.exports = {

    getEmails,
    getEmailById,
    createEmail,
    updateEmail,
    updateEstadoEmail,
    getEnviosByEmail,
    getEnviosByColegio

    
};


