const express = require("express");
const cors = require("cors");

const connectDB = require("./src/db/databasemanager");
const activityRoutes = require("./src/routes/activityRoutes");

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./src/swagger");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

/* Root Test Route */
app.get("/", (req, res) => {
    res.send("Activity Feed API Running 🚀");
});

app.use("/api", activityRoutes);

/* Swagger Route */
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});