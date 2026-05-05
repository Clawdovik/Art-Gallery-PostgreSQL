module.exports = app => {
  const auth = require("../controllers/auth.controller.js");
  const { authRateLimit } = require("../middleware/auth-rate-limit.middleware.js");
  const router = require("express").Router();

  router.post("/signup", authRateLimit, auth.register);
  router.post("/register", authRateLimit, auth.register);
  router.post("/login", authRateLimit, auth.login);
  router.post("/logout", auth.logout);
  router.get("/session", auth.getSession);

  app.use('/api/auth', router);
};