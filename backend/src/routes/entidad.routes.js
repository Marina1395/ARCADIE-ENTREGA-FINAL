const express = require("express");

//=====IMPORTAMOS EL CONTROLLER DE ENTIDADES=====//
const entidadController = require("../controllers/entidad.controller");

//=====IMPORTAMOS MULTER PARA RECIBIR ARCHIVOS CSV=====//
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

//=====CREAMOS ROUTER DE EXPRESS=====//
const router = express.Router();


//=====OBTENER TODAS LAS ENTIDADES=====//
router.get("/", entidadController.getEntidades);


//=====IMPORTAR ENTIDADES DESDE UN ARCHIVO CSV=====//
router.post(
    "/importar",
    upload.single("archivo"),
    entidadController.importarArchivoCsv
);

//=====IMPORTAR EMPRESAS DESDE UN ARCHIVO EXCEL=====//
router.post(

    "/importar-excel",
    upload.single("archivo"),
    entidadController.importarArchivoExcel
    
);

//=====OBTENER UNA ENTIDAD POR SU ID=====//
router.get("/:id", entidadController.getEntidadById);


//=====CREAR UNA NUEVA ENTIDAD=====//
router.post("/", entidadController.createEntidad);


//=====MODIFICAR LOS DATOS DE UNA ENTIDAD=====//
router.put("/:id", entidadController.updateEntidad);


//=====CAMBIAR EL ESTADO ACTIVO/INACTIVO=====//
router.patch("/:id/estado", entidadController.updateEstadoEntidad);


//=====EXPORTAR LAS RUTAS=====//
module.exports = router;