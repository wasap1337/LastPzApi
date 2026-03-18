module.exports = {
  PORT: 3000,
  ORDER_STATUSES: ["new", "processing", "ready_for_pickup", "completed", "canceled"],
  ADMIN_CREDENTIALS: { username: "admin_student", password: "supersecretpassword" },
  DEFAULT_PHONE_REGEX: /^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/
};