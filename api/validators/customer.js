const { body, param } = require("express-validator");
exports.createCustomer = [ body("name").isLength({min:3}), body("email").isEmail(), body("phone").notEmpty() ];
exports.updateCustomer = [ param("id").isInt() ];