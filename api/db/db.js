const Database = require("better-sqlite3");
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
module.exports = db;