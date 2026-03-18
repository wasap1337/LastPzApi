const config = require("../config");
const AppError = require("../utils/AppError");
module.exports = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Basic ")) return next(new AppError("Требуется авторизация", 401));
  const creds = Buffer.from(auth.split(" ")[1], "base64").toString("ascii").split(":");
  if (creds[0] === config.ADMIN_CREDENTIALS.username && creds[1] === config.ADMIN_CREDENTIALS.password) next();
  else next(new AppError("Неверные данные", 401));
};