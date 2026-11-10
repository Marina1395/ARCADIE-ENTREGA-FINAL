
const express = require("express");
const multer = require("multer");

const campanaImportacionController = require(
    "../controllers/campanaImportacion.controller"
);

const router = express.Router();

const upload = multer({
    dest: "uploads/"
});


//=====COMPROBAR QUE LAS RUTAS FUNCIONAN=====//
router.get("/prueba", (req, res) => {

    res.json({
        mensaje: "Importación de campañas preparada",
        envioRealizado: false
    });

});


//=====OBTENER TODAS LAS CAMPAÑAS=====//
router.get(
    "/campanas",
    campanaImportacionController.getCampanas
);


//=====OBTENER ENTIDADES DE UNA CAMPAÑA=====//
router.get(
    "/:id_campana/entidades",
    campanaImportacionController.getEntidadesCampana
);


//=====PREVISUALIZAR EXCEL SIN GUARDAR=====//
router.post(
    "/previsualizar",
    upload.single("archivo"),
    campanaImportacionController.previsualizarExcel
);


//=====PREVISUALIZAR CSV SIN GUARDAR=====//
router.post(
    "/previsualizar-csv",
    upload.single("archivo"),
    campanaImportacionController.previsualizarCsv
);


//=====CONFIRMAR IMPORTACIÓN DE CAMPAÑAS=====//
router.post(
    "/confirmar-importacion",
    campanaImportacionController.confirmarImportacion
);


//=====EXPORTAR LAS RUTAS=====//
module.exports = router;
