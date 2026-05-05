module.exports = app => {
    const goodsgroups = require("../controllers/goodsgroup.controller.js");
    const { ensureAdmin } = require("../middleware/auth.middleware.js");
    const router = require("express").Router();

    router.post("/", ensureAdmin, goodsgroups.create);
    router.get("/", goodsgroups.findAll);
    router.get("/:id", goodsgroups.findOne);
    router.put("/:id", ensureAdmin, goodsgroups.update);
    router.delete("/:id", ensureAdmin, goodsgroups.delete);

    app.use('/api/goodsgroups', router);
};