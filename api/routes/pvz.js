const r = require("express").Router(); const db = require("../db/db");
r.get("/", (req,res) => res.json(db.prepare("SELECT * FROM pvz").all())); module.exports = r;