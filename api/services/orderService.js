const db = require("../db/db");
exports.getAll = () => db.prepare("SELECT * FROM orders ORDER BY createdAt DESC").all();
exports.getById = (id) => { const o = db.prepare("SELECT * FROM orders WHERE id=?").get(id); if(o) o.items = db.prepare("SELECT * FROM order_items WHERE orderId=?").all(id); return o; };
exports.create = (d) => db.transaction(() => { 
  const i = db.prepare("INSERT INTO orders (customerId, status, pvzId) VALUES (?,?,?)").run(d.customerId, "new", d.pvzId); 
  d.items.forEach(it => db.prepare("INSERT INTO order_items (orderId, productName, quantity, price) VALUES (?,?,?,?)").run(i.lastInsertRowid, it.productName, it.quantity, it.price));
  return exports.getById(i.lastInsertRowid); 
})();
exports.update = (id, d) => { db.prepare("UPDATE orders SET status=? WHERE id=?").run(d.status, id); return exports.getById(id); };
exports.delete = (id) => db.prepare("DELETE FROM orders WHERE id=?").run(id);
exports.getStats = () => ({ total: db.prepare("SELECT count(*) as c FROM orders").get().c });