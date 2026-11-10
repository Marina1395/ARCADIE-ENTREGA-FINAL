
const express = require("express");

const router = express.Router();

const campanaEnvioController = require("../controllers/campanaEnvio.controller");


// ===== OBTENER HISTORIAL DE UNA CAMPAÑA ===== //

router.get(
    "/:id_campana/historial",
    campanaEnvioController.getHistorialCampana
);


module.exports = router;
