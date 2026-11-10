
const pool = require("../db/connection");


//=====OBTENER TODAS LAS ENTIDADES=====//
const getEntidades = async () => {

    const result = await pool.query(
        "SELECT * FROM entidad ORDER BY id_entidad ASC"
    );

    return result.rows;
};


//=====OBTENER UNA ENTIDAD POR SU ID=====//
const getEntidadById = async (id_entidad) => {

    const result = await pool.query(
        "SELECT * FROM entidad WHERE id_entidad = $1",
        [id_entidad]
    );

    return result.rows[0];
};


//=====OBTENER ENTIDADES ACTIVAS CON EMAIL=====//
const getEntidadesActivasConEmail = async (tipo_entidad) => {

    const result = await pool.query(

        `SELECT * FROM entidad
         WHERE estado = true
         AND email1 IS NOT NULL
         AND TRIM(email1) <> ''
         AND tipo_entidad IN ('colegio', 'empresa')
         AND ($1 = 'todos' OR tipo_entidad = $1)
         ORDER BY id_entidad ASC`,

        [tipo_entidad]

    );

    return result.rows;

};


//=====CREAR UNA NUEVA ENTIDAD=====//
const createEntidad = async (
    nombre,
    direccion,
    email1,
    email2,
    telefono,
    otra_informacion,
    estado,
    tipo_entidad,
    email3 = null,
    email4 = null,
    email5 = null

) => {

    const result = await pool.query(

        `INSERT INTO entidad
        (nombre, direccion, email1, email2, email3, email4, email5, telefono,
         otra_informacion, estado, tipo_entidad)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,

        [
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
        ]
    );

    return result.rows[0];
};


//=====MODIFICAR LOS DATOS DE UNA ENTIDAD=====//
const updateEntidad = async (

    id_entidad,
    nombre,
    direccion,
    email1,
    email2,
    telefono,
    otra_informacion,
    estado,
    tipo_entidad,
    email3 = null,
    email4 = null,
    email5 = null

) => {

    const result = await pool.query(

        `UPDATE entidad
         SET nombre = $1,
             direccion = $2,
             email1 = $3,
             email2 = $4,
             email3=$5,
             email4=$6,
             email5=$7,
             telefono = $8,
             otra_informacion = $9,
             estado = $10,
             tipo_entidad = $11
         WHERE id_entidad = $12
         RETURNING *`,

        [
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
            tipo_entidad,
            id_entidad
        ]
    );

    return result.rows[0];
};


//=====CAMBIAR SOLAMENTE EL ESTADO ACTIVO/INACTIVO=====//
const updateEstadoEntidad = async (id_entidad, estado) => {

    const result = await pool.query(
        `UPDATE entidad
         SET estado = $1
         WHERE id_entidad = $2
         RETURNING *`,
        [estado, id_entidad]
    );

    return result.rows[0];
};



//=====EXPORTAR LAS FUNCIONES=====//
module.exports = {

    getEntidades,
    getEntidadById,
    getEntidadesActivasConEmail,
    createEntidad,
    updateEntidad,
    updateEstadoEntidad

};