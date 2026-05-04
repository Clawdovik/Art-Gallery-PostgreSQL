module.exports = app => {
    const pictures = require("../controllers/picture.controller.js");
    const { ensureAuthenticated, isOwnerOrAdmin } = require("../middleware/auth.middleware");
    const db = require("../models");
    const router = require("express").Router();

    router.post("/", ensureAuthenticated, pictures.create);
    router.get("/", pictures.findAll);
    router.get("/price", pictures.findAllByPriceRaw);
    router.get("/:id", pictures.findOne);
    router.put("/:id", ensureAuthenticated, isOwnerOrAdmin(db.picture, 'Picture', 'userId'), pictures.update);
    router.delete("/:id", ensureAuthenticated, isOwnerOrAdmin(db.picture, 'Picture', 'userId'), pictures.delete);

    app.use('/api/pictures', router);
};