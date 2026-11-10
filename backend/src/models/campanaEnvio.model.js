
const pool = require("../db/connection");


//=====OBTENER HISTORIAL DE UNA CAMPAÑA=====//
const getHistorialCampana = async (idCampana) => {

    const resultado = await pool.query(

        `SELECT *
         FROM campana_envio
         WHERE id_campana = $1
         ORDER BY fecha_registro DESC`,

        [idCampana]

    );

    return resultado.rows;

};



//=====COMPROBAR SI UNA DIRECCIÓN YA ESTÁ REGISTRADA EN LA CAMPAÑA=====//
const existeEnvioEnCampana = async (
    idCampana,
    emailDestino
) => {

    const resultado = await pool.query(

        `SELECT EXISTS (
            SELECT 1
            FROM campana_envio
            WHERE id_campana = $1
              AND LOWER(TRIM(email_destino)) =
                  LOWER(TRIM($2))
              AND estado IN (
                  'pendiente',
                  'enviando',
                  'enviado'
              )
        ) AS existe`,

        [idCampana, emailDestino]

    );

    return resultado.rows[0].existe;

};



//=====COMPROBAR SI LA DIRECCIÓN APARECE EN EL HISTORIAL ANTIGUO DE EMPRESAS=====//
const existeEnvioAnterior = async (emailDestino) => {

    const resultado = await pool.query(

        `SELECT EXISTS (
            SELECT 1
            FROM registro_envios_empresas
            WHERE LOWER(TRIM(email_destino)) =
                  LOWER(TRIM($1))
              AND LOWER(TRIM(estado)) IN (
                  'enviado',
                  'enviando',
                  'pendiente',
                  'aceptado_por_smtp'
              )
        ) AS existe`,

        [emailDestino]

    );

    return resultado.rows[0].existe;

};



//=====COMPROBAR SI LA DIRECCIÓN YA APARECE EN OTRA CAMPAÑA=====//
const existeEnvioEnOtraCampana = async (
    idCampana,
    emailDestino
) => {

    const resultado = await pool.query(

        `SELECT EXISTS (
            SELECT 1
            FROM campana_envio
            WHERE id_campana <> $1
              AND LOWER(TRIM(email_destino)) =
                  LOWER(TRIM($2))
              AND estado IN (
                  'pendiente',
                  'enviando',
                  'enviado'
              )
        ) AS existe`,

        [idCampana, emailDestino]

    );

    return resultado.rows[0].existe;

};




//=======RESERVAR UN ENVIO PARA EVITAR DUPLICADOS=====//
const reservarEnvio = async (

    idCampana,
    idEntidad,
    idEmail,
    emailDestino
) => {

    const resultado = await pool.query(


        `INSERT INTO campana_envio (
            id_campana,
            id_entidad,
            id_email,
            email_destino,
            estado
        )
        VALUES ($1, $2, $3, LOWER(TRIM($4)), 'pendiente')
        ON CONFLICT DO NOTHING
        RETURNING id_campana_envio`,

        [idCampana, idEntidad, idEmail, emailDestino]

    );

    return resultado.rows[0] || null;

};
    






//=====COMPROBAR SI EL CORREO YA APARECE EN EMAIL ENVIO=====//
const correoYaEnviado = async (emailDestino) => {

    const resultado = await pool.query(


        `SELECT EXISTS (
         SELECT 1
         FROM email_envio
         WHERE LOWER(TRIM(email_destino))=
           LOWER(TRIM($1))
           AND UPPER(TRIM(estado)) = 'OK'
        ) AS existe`,

        [emailDestino]

    );

    return resultado.rows[0].existe;


};





//=====EXPORTAR FUNCIONES=====//
module.exports = {

    getHistorialCampana,
    existeEnvioEnCampana,
    existeEnvioAnterior,
    existeEnvioEnOtraCampana,
    correoYaEnviado,
    reservarEnvio

};
