
//1.=====IMPORTAMOS EXPRESS Y CONTROLLER=====//
const express = require("express");



//2.=====IMPORTAMOS CONTROLLER=====//
const emailController = require("../controllers/email.controller");



//3.=====CREAR ROUTER=====//
const router = express.Router();


//4.=====CREAMOS LAS RUTAS=====//

/*Obtener todos los emails*/
router.get("/", emailController.getEmails);


/*Obtener un email por su ID*/
router.get("/:id_email", emailController.getEmailById);


/*Crear un nuevo email*/
router.post("/", emailController.createEmail);


/*Modificar un email*/
router.put("/:id_email", emailController.updateEmail);


/*Cambiar solamente el estado de un email*/
router.put("/:id_email/estado", emailController.updateEstadoEmail);


/*Enviar un email*/
router.post("/:id_email/enviar", emailController.enviarEmail);


//4.=====EXPORTAMOS ROUTER=====//
module.exports = router;







