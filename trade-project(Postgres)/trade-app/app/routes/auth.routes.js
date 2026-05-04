module.exports = app => {
  const auth = require("../controllers/auth.controller.js");
  const router = require("express").Router();

  router.post("/signup", auth.register);
  router.post("/register", auth.register);
  router.post("/login", auth.login);
  router.post("/logout", auth.logout);
  router.get("/session", auth.getSession);

  app.use('/api/auth', router);
};