const db = require("../db/db");
exports.getAll = () => db.prepare("SELECT * FROM customers ORDER BY registeredAt DESC").all();
exports.getById = (id) => db.prepare("SELECT * FROM customers WHERE id=?").get(id);
exports.create = (d) => { const i = db.prepare("INSERT INTO customers (name, email, phone) VALUES (?,?,?)").run(d.name, d.email, d.phone); return exports.getById(i.lastInsertRowid); };
exports.update = (id, d) => { db.prepare("UPDATE customers SET name=? WHERE id=?").run(d.name, id); return exports.getById(id); };
exports.delete = (id) => db.prepare("DELETE FROM customers WHERE id=?").run(id);