const fs = require('fs');
const path = require('path');

// База всего кода проекта
const files = {
  "package.json": `{
  "name": "tech-store-api",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": { "dev": "nodemon server.js", "start": "node server.js" },
  "dependencies": { "better-sqlite3": "^9.4.3", "cors": "^2.8.5", "express": "^4.18.3", "express-validator": "^7.0.1", "swagger-jsdoc": "^6.2.8", "swagger-ui-express": "^5.0.0" },
  "devDependencies": { "nodemon": "^3.1.0" }
}`,

  "config.js": `module.exports = {
  PORT: 3000,
  ORDER_STATUSES: ["new", "processing", "ready_for_pickup", "completed", "canceled"],
  ADMIN_CREDENTIALS: { username: "admin_student", password: "supersecretpassword" },
  DEFAULT_PHONE_REGEX: /^\\+7\\(\\d{3}\\)\\d{3}-\\d{2}-\\d{2}$/
};`,

  "swagger.js": `const swaggerJsdoc = require("swagger-jsdoc");
module.exports = swaggerJsdoc({
  definition: { openapi: "3.0.0", info: { title: "Магазин API", version: "1.0.0" } },
  apis: [] // Документация будет браться из контроллеров или yaml
});`,

  "utils/AppError.js": `class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = String(statusCode).startsWith("4") ? "fail" : "error";
  }
}
module.exports = AppError;`,

  "middleware/auth.js": `const config = require("../config");
const AppError = require("../utils/AppError");
module.exports = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Basic ")) return next(new AppError("Требуется авторизация", 401));
  const creds = Buffer.from(auth.split(" ")[1], "base64").toString("ascii").split(":");
  if (creds[0] === config.ADMIN_CREDENTIALS.username && creds[1] === config.ADMIN_CREDENTIALS.password) next();
  else next(new AppError("Неверные данные", 401));
};`,

  "db/db.js": `const Database = require("better-sqlite3");
const db = new Database("store.db");
db.pragma("foreign_keys = ON");
db.exec("CREATE TABLE IF NOT EXISTS pvz (id INTEGER PRIMARY KEY, address TEXT, city TEXT);" +
  "CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT UNIQUE, phone TEXT UNIQUE, registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP);" +
  "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, customerId INTEGER, totalPrice REAL DEFAULT 0, status TEXT, pvzId INTEGER, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP);" +
  "CREATE TABLE IF NOT EXISTS order_items (orderId INTEGER, productName TEXT, quantity INTEGER, price REAL, FOREIGN KEY(orderId) REFERENCES orders(id) ON DELETE CASCADE);");
if (db.prepare("SELECT COUNT(*) as c FROM pvz").get().c === 0) {
  const ins = db.prepare("INSERT INTO pvz (id, address, city) VALUES (?, ?, ?)");
  [[1, "ул. Ленина 12", "Москва"], [2, "пр. Мира 5", "СПб"]].forEach(p => ins.run(...p));
}
module.exports = db;`,

  "validators/customer.js": `const { body, param } = require("express-validator");
exports.createCustomer = [ body("name").isLength({min:3}), body("email").isEmail(), body("phone").notEmpty() ];
exports.updateCustomer = [ param("id").isInt() ];`,

  "validators/order.js": `const { body, param } = require("express-validator");
exports.createOrder = [ body("customerId").isInt(), body("pvzId").isInt(), body("items").isArray() ];
exports.updateOrder = [ param("id").isInt() ];
exports.getAllOrdersQuery = [];`,

  "services/customerService.js": `const db = require("../db/db");
exports.getAll = () => db.prepare("SELECT * FROM customers ORDER BY registeredAt DESC").all();
exports.getById = (id) => db.prepare("SELECT * FROM customers WHERE id=?").get(id);
exports.create = (d) => { const i = db.prepare("INSERT INTO customers (name, email, phone) VALUES (?,?,?)").run(d.name, d.email, d.phone); return exports.getById(i.lastInsertRowid); };
exports.update = (id, d) => { db.prepare("UPDATE customers SET name=? WHERE id=?").run(d.name, id); return exports.getById(id); };
exports.delete = (id) => db.prepare("DELETE FROM customers WHERE id=?").run(id);`,

  "services/orderService.js": `const db = require("../db/db");
exports.getAll = () => db.prepare("SELECT * FROM orders ORDER BY createdAt DESC").all();
exports.getById = (id) => { const o = db.prepare("SELECT * FROM orders WHERE id=?").get(id); if(o) o.items = db.prepare("SELECT * FROM order_items WHERE orderId=?").all(id); return o; };
exports.create = (d) => db.transaction(() => { 
  const i = db.prepare("INSERT INTO orders (customerId, status, pvzId) VALUES (?,?,?)").run(d.customerId, "new", d.pvzId); 
  d.items.forEach(it => db.prepare("INSERT INTO order_items (orderId, productName, quantity, price) VALUES (?,?,?,?)").run(i.lastInsertRowid, it.productName, it.quantity, it.price));
  return exports.getById(i.lastInsertRowid); 
})();
exports.update = (id, d) => { db.prepare("UPDATE orders SET status=? WHERE id=?").run(d.status, id); return exports.getById(id); };
exports.delete = (id) => db.prepare("DELETE FROM orders WHERE id=?").run(id);
exports.getStats = () => ({ total: db.prepare("SELECT count(*) as c FROM orders").get().c });`,

  "controllers/customerController.js": `const s = require("../services/customerService");
exports.getAll = async (req, res, next) => { try { res.json(s.getAll()); } catch(e) { next(e); } };
exports.getById = async (req, res, next) => { try { res.json(s.getById(req.params.id)); } catch(e) { next(e); } };
exports.create = async (req, res, next) => { try { res.status(201).json(s.create(req.body)); } catch(e) { next(e); } };
exports.update = async (req, res, next) => { try { res.json(s.update(req.params.id, req.body)); } catch(e) { next(e); } };
exports.delete = async (req, res, next) => { try { s.delete(req.params.id); res.status(204).send(); } catch(e) { next(e); } };`,

  "controllers/orderController.js": `const s = require("../services/orderService");
exports.getAll = async (req, res, next) => { try { res.json(s.getAll()); } catch(e) { next(e); } };
exports.getById = async (req, res, next) => { try { res.json(s.getById(req.params.id)); } catch(e) { next(e); } };
exports.create = async (req, res, next) => { try { res.status(201).json(s.create(req.body)); } catch(e) { next(e); } };
exports.update = async (req, res, next) => { try { res.json(s.update(req.params.id, req.body)); } catch(e) { next(e); } };
exports.delete = async (req, res, next) => { try { s.delete(req.params.id); res.status(204).send(); } catch(e) { next(e); } };
exports.getStats = async (req, res, next) => { try { res.json(s.getStats()); } catch(e) { next(e); } };`,

  "routes/customers.js": `const r = require("express").Router(); const c = require("../controllers/customerController"); const auth = require("../middleware/auth");
r.get("/", c.getAll); r.get("/:id", c.getById); r.post("/", auth, c.create); r.put("/:id", auth, c.update); r.delete("/:id", auth, c.delete); module.exports = r;`,

  "routes/orders.js": `const r = require("express").Router(); const c = require("../controllers/orderController"); const auth = require("../middleware/auth");
r.get("/", c.getAll); r.get("/:id", c.getById); r.post("/", auth, c.create); r.put("/:id", auth, c.update); r.delete("/:id", auth, c.delete); module.exports = r;`,

  "routes/pvz.js": `const r = require("express").Router(); const db = require("../db/db");
r.get("/", (req,res) => res.json(db.prepare("SELECT * FROM pvz").all())); module.exports = r;`,

  "routes/stats.js": `const r = require("express").Router(); const c = require("../controllers/orderController"); const auth = require("../middleware/auth");
r.get("/", auth, c.getStats); module.exports = r;`,

  "server.js": `const express = require("express"); const cors = require("cors"); const swaggerUi = require("swagger-ui-express");
const app = express(); app.use(cors()); app.use(express.json());
app.use((req, res, next) => { console.log("[" + new Date().toISOString() + "] " + req.method + " " + req.url); next(); });
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(require("./swagger")));
app.use("/api/customers", require("./routes/customers")); app.use("/api/orders", require("./routes/orders"));
app.use("/api/pvz", require("./routes/pvz")); app.use("/api/stats", require("./routes/stats"));
app.use((err, req, res, next) => { res.status(err.statusCode || 500).json({ error: err.message || "Ошибка сервера" }); });
app.listen(3000, () => console.log("Сервер запущен: http://localhost:3000\\nДокументация: http://localhost:3000/api-docs"));`
};

// Скрипт создания файлов
Object.entries(files).forEach(([filepath, content]) => {
  const fullPath = path.join(__dirname, filepath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content);
});

console.log("✅ ПРОЕКТ УСПЕШНО СОБРАН! Теперь введи: npm install");