
//=====IMPORTAMOS EXPRESS=====//
const express = require("express");


//=====IMPORTAMOS EL CONTROLLER DE ENVÍOS=====//
const emailEnvioController = require("../controllers/emailEnvio.controller");


//=====CREAMOS EL ROUTER=====//
const router = express.Router();


//=====OBTENER TODOS LOS ENVÍOS=====//
router.get("/", emailEnvioController.getEnvios);


//=====OBTENER HISTÓRICO POR EMAIL=====//
router.get("/email/:id_email", emailEnvioController.getEnviosByEmail);


//=====OBTENER HISTÓRICO POR ENTIDAD=====//
router.get("/entidad/:id_entidad", emailEnvioController.getEnviosByEntidad);


//=====OBTENER UN ENVÍO POR SU ID=====//
router.get("/:id_envio", emailEnvioController.getEnvioById);


//=====REGISTRAR UN NUEVO ENVÍO=====//
router.post("/", emailEnvioController.createEmailEnvio);


//=====EXPORTAR EL ROUTER=====//
module.exports = router;
