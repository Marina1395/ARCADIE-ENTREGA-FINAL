
const express = require("express");
const cors = require("cors");
const pool = require("./db/connection");


//===== IMPORTAR LAS RUTAS =====//
const entidadRoutes = require("./routes/entidad.routes");
const emailRoutes = require("./routes/email.routes");
const emailEnvioRoutes = require("./routes/emailEnvio.routes");
const campanaImportacionRoutes = require("./routes/campanaImportacion.routes");
const campanaEnvioRoutes = require("./routes/campanaEnvio.routes");


//===== CREAMOS NUESTRA APP CON EXPRESS =====//
const app = express();


//===== HABILITAMOS CORS =====//
app.use(cors());


//===== PERMITIMOS RECIBIR JSON =====//
app.use(express.json());


//===== RUTAS DE ENTIDADES =====//
app.use("/entidades", entidadRoutes);


//===== RUTAS DE EMAILS =====//
app.use("/emails", emailRoutes);


//===== RUTAS DE ENVÍOS DE EMAILS =====//
app.use("/emailEnvio", emailEnvioRoutes);


//===== RUTAS DE IMPORTACIÓN DE CAMPAÑAS =====//
app.use("/campanas", campanaImportacionRoutes);


//====RUTA DE ENVIO DE CAMPAÑAS=====//
app.use("/campana-envios", campanaEnvioRoutes);


//===== PUERTO DEL SERVIDOR =====//
const PORT = 3000;


//===== COMPROBAMOS LA CONEXIÓN CON POSTGRESQL =====//
pool.query("SELECT NOW()")

    .then(() => {

        console.log("Conexión con PostgreSQL correcta");

    })

    .catch((error) => {

        console.error(
            "Error al conectar con PostgreSQL:",
            error
        );

    });


//===== INICIAMOS EL SERVIDOR =====//
app.listen(PORT, () => {

    console.log(
        `Servidor ejecutándose en http://localhost:${PORT}`
    );

});
