

const pool = require("../db/connection");


//=====OBTENER EL HISTÓRICO DE TODOS LOS ENVÍOS=====//
const getEnvios = async () => {

    const result = await pool.query(
        "SELECT * FROM email_envio"
    );

    return result.rows;
};


//=====OBTENER UN ENVÍO POR SU ID=====//
const getEnvioById = async (id_envio) => {

    const result = await pool.query(
        "SELECT * FROM email_envio WHERE id_envio = $1",
        [id_envio]
    );

    return result.rows[0];
};


//=====REGISTRAR UN ENVÍO DE EMAIL=====//
const createEmailEnvio = async (
    id_email,
    id_entidad,
    email_destino,
    asunto_final,
    cuerpo_html_final,
    estado,
    message_id,
    fecha_lectura,
    error
) => {

    const result = await pool.query(

        `INSERT INTO email_envio (
            id_email,
            id_entidad,
            email_destino,
            asunto_final,
            cuerpo_html_final,
            estado,
            message_id,
            fecha_lectura,
            error
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,

        [
            id_email,
            id_entidad,
            email_destino,
            asunto_final,
            cuerpo_html_final,
            estado,
            message_id,
            fecha_lectura,
            error
        ]
    );

    return result.rows[0];
};


//=====OBTENER EL HISTÓRICO DE UN EMAIL=====//
const getEnviosByEmail = async (id_email) => {

    const result = await pool.query(
        "SELECT * FROM email_envio WHERE id_email = $1",
        [id_email]
    );

    return result.rows;
};


//=====OBTENER EL HISTÓRICO DE UNA ENTIDAD=====//
const getEnviosByEntidad = async (id_entidad) => {

    const result = await pool.query(
        "SELECT * FROM email_envio WHERE id_entidad = $1",
        [id_entidad]
    );

    return result.rows;
};


//=====EXPORTAMOS LAS FUNCIONES=====//
module.exports = {
    getEnvios,
    getEnvioById,
    createEmailEnvio,
    getEnviosByEmail,
    getEnviosByEntidad
};

    

    




