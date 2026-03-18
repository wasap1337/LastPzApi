const express = require("express"); const cors = require("cors"); const swaggerUi = require("swagger-ui-express");
const app = express(); app.use(cors()); app.use(express.json());
app.use((req, res, next) => { console.log("[" + new Date().toISOString() + "] " + req.method + " " + req.url); next(); });
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(require("./swagger")));
app.use("/api/customers", require("./routes/customers")); app.use("/api/orders", require("./routes/orders"));
app.use("/api/pvz", require("./routes/pvz")); app.use("/api/stats", require("./routes/stats"));
app.use((err, req, res, next) => { res.status(err.statusCode || 500).json({ error: err.message || "Ошибка сервера" }); });
app.listen(3000, () => console.log("Сервер запущен: http://localhost:3000\nДокументация: http://localhost:3000/api-docs"));