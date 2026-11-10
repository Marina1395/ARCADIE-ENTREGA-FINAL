
const campanaEnvioModel = require("../models/campanaEnvio.model")


//=====OBTENER EL HISTORIAL DE UNA CAMPAÑA=====//
const getHistorialCampana = async (req, res) => {



    try {

        /*Recibimos el id de la campaña desde la URL*/
        const idCampana = Number(req.params.id_campana);


        /*Comprobamos que sea válido*/
        if (!Number.isSafeInteger(idCampana) || idCampana <= 0) {

            return res.status(400).json({

                error: "El ID de la campaña no es válido."

            });

        }


        /*Consultamos PostgreSQL mediante el modelo*/
        const historial = await campanaEnvioModel.getHistorialCampana(idCampana);


        /*Devolvemos los resultados*/
        return res.status(200).json({

            id_campana: idCampana,
            cantidad: historial.length,
            historial

        });


    } catch (error) {


        console.error("Error al obtener el historial:", error);

        return res.status(500).json({
            error: "Error al consultar el historial de la campaña."
        });

    }

};




//=====RESERVAR UN ENVÍO PARA EVITAR DUPLICADOS=====//
const reservarEnvio = async (req, res) => {

    try {

        const { id_campana, id_entidad, id_email, email_destino } = req.body;

        if (
            ![id_campana, id_entidad, id_email].every(
                id => Number.isSafeInteger(id) && id > 0
            ) ||
            typeof email_destino !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email_destino.trim())
        ) {
            return res.status(400).json({
                error: "Los datos de la reserva no son válidos."
            });
        }

        const reserva = await campanaEnvioModel.reservarEnvio(
            id_campana,
            id_entidad,
            id_email,
            email_destino
        );

        if (!reserva) {
            return res.status(409).json({
                error: "Este correo ya está reservado o enviado en esta campaña."
            });
        }

        return res.status(201).json({
            mensaje: "Envío reservado correctamente.",
            reserva
        });

    } catch (error) {

        console.error("Error al reservar el envío:", error);

        return res.status(500).json({
            error: "No se ha podido reservar el envío."
        });

    }

};

module.exports = {

    getHistorialCampana,
    reservarEnvio

};

















