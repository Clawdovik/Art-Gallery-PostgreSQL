module.exports = app => {
    const goodsgroups = require("../controllers/goodsgroup.controller.js");
    const router = require("express").Router();

    router.post("/", goodsgroups.create);
    router.get("/", goodsgroups.findAll);
    router.get("/:id", goodsgroups.findOne);
    router.put("/:id", goodsgroups.update);
    router.delete("/:id", goodsgroups.delete);

    app.use('/api/goodsgroups', router);
};