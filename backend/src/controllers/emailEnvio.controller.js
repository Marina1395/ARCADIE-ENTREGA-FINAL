
//=====IMPORTAMOS EL MODELO DE ENVÍOS=====//
const emailEnvioModel = require("../models/emailEnvio.model");


//=====OBTENER EL HISTÓRICO DE TODOS LOS ENVÍOS=====//
const getEnvios = async (req, res) => {

    try {
        const envios = await emailEnvioModel.getEnvios();

        res.json(envios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Error al obtener el histórico de envíos"
        });
    }
};


//=====OBTENER UN ENVÍO POR SU ID=====//
const getEnvioById = async (req, res) => {

    try {
        const { id_envio } = req.params;

        const envio = await emailEnvioModel.getEnvioById(id_envio);

        if (!envio) {
            return res.status(404).json({
                error: "Envío no encontrado"
            });
        }

        res.json(envio);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Error al obtener el envío"
        });
    }
};


//=====REGISTRAR UN NUEVO ENVÍO=====//
const createEmailEnvio = async (req, res) => {

    try {
        const {
            id_email,
            id_entidad,
            email_destino,
            asunto_final,
            cuerpo_html_final,
            estado,
            message_id,
            fecha_lectura,
            error
        } = req.body;

        const nuevoEnvio = await emailEnvioModel.createEmailEnvio(
            id_email,
            id_entidad,
            email_destino,
            asunto_final,
            cuerpo_html_final,
            estado,
            message_id,
            fecha_lectura,
            error
        );

        res.status(201).json(nuevoEnvio);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Error al registrar el envío"
        });
    }
};


//=====OBTENER EL HISTÓRICO POR EMAIL=====//
const getEnviosByEmail = async (req, res) => {

    try {
        const { id_email } = req.params;

        const envios = await emailEnvioModel.getEnviosByEmail(id_email);

        res.json(envios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Error al obtener los envíos del email"
        });
    }
};


//=====OBTENER EL HISTÓRICO POR ENTIDAD=====//
const getEnviosByEntidad = async (req, res) => {

    try {
        const { id_entidad } = req.params;

        const envios = await emailEnvioModel.getEnviosByEntidad(
            id_entidad
        );

        res.json(envios);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Error al obtener los envíos de la entidad"
        });
    }
};


//=====EXPORTAMOS LAS FUNCIONES=====//
module.exports = {
    getEnvios,
    getEnvioById,
    createEmailEnvio,
    getEnviosByEmail,
    getEnviosByEntidad
};

