const swaggerJsdoc = require("swagger-jsdoc");
module.exports = swaggerJsdoc({
  definition: { openapi: "3.0.0", info: { title: "Магазин API", version: "1.0.0" } },
  apis: [] // Документация будет браться из контроллеров или yaml
});