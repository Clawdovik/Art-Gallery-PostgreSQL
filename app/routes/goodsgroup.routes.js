/**
 * @swagger
 * components:
 * schemas:
 * GoodsGroup:
 * type: object
 * required:
 * - name
 * properties:
 * id:
 * type: integer
 * description: Автоматический ID группы
 * name:
 * type: string
 * description: Название группы товаров
 * description:
 * type: string
 * description: Описание группы
 * baseGoodsGroup:
 * type: integer
 * description: ID родительской группы
 * example:
 * name: "Электроника"
 * description: "Гаджеты и устройства"
 * baseGoodsGroup: null
 */
// app/routes/goodsgroup.routes.js
module.exports = app => {
    const goodsgroups = require("../controllers/goodsgroup.controller.js");
    var router = require("express").Router();

    //Документация к маршрутам (пример для GET и POST)
    /**
   * @swagger
   * /api/goodsgroups:
   * post:
   * summary: Создать новую группу товаров
   * tags: [GoodsGroups]
   * requestBody:
   * required: true
   * content:
   * application/json:
   * schema:
   * $ref: '#/components/schemas/GoodsGroup'
   * responses:
   * 200:
   * description: Группа успешно создана
   * content:
   * application/json:
   * schema:
   * $ref: '#/components/schemas/GoodsGroup'
   * 500:
   * description: Ошибка сервера
   */
    router.post("/", goodsgroups.create);

    /**
     * @swagger
     * /api/goodsgroups:
     * get:
     * summary: Получить список всех групп товаров
     * tags: [GoodsGroups]
     * responses:
     * 200:
     * description: Список групп товаров
     * content:
     * application/json:
     * schema:
     * type: array
     * items:
     * $ref: '#/components/schemas/GoodsGroup'
     * 500:
     * description: Ошибка сервера
     */
    router.get("/", goodsgroups.findAll);
    router.get("/:id", goodsgroups.findOne);
    router.put("/:id", goodsgroups.update);
    router.delete("/:id", goodsgroups.delete);
    router.delete("/", goodsgroups.deleteAll);

    // Базовый URL
    app.use('/api/goodsgroups', router);
};