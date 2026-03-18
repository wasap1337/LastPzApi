const r = require("express").Router(); const c = require("../controllers/orderController"); const auth = require("../middleware/auth");
r.get("/", auth, c.getStats); module.exports = r;