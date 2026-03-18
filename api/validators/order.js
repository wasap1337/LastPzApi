const { body, param } = require("express-validator");
exports.createOrder = [ body("customerId").isInt(), body("pvzId").isInt(), body("items").isArray() ];
exports.updateOrder = [ param("id").isInt() ];
exports.getAllOrdersQuery = [];