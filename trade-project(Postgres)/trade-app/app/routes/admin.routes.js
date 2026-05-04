module.exports = app => {
    const admin = require("../controllers/admin.controller.js");
    const { ensureAdmin } = require("../middleware/auth.middleware");
    const router = require("express").Router();

    router.use(ensureAdmin); // Все маршруты ниже требуют прав админа

    router.get("/users", admin.findAllUsers);
    router.get("/stats", admin.getStats);
    router.get("/users/role/:role", admin.getUsersByRole);

    app.use('/api/admin', router);
};