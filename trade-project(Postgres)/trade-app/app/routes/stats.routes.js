// app/routes/stats.routes.js
module.exports = app => {
    // Импортируем контроллер статистики
    const stats = require("../controllers/stats.controller.js");
    
    const router = require("express").Router();

    /**
     * @swagger
     * /api/stats/leaderboard:
     *   get:
     *     tags: [Stats]
     *     summary: Получить списки лучших игроков (Топ богатых, Топ коллекционеров, Топ бизнесменов)
     *     responses:
     *       200:
     *         description: Объект со списками лидеров
     */
    router.get("/leaderboard", stats.getLeaderboard);

    // ВАРИАНТ 1: путь /api/stats/leaderboard (рекомендуется)
    app.use('/api/stats', router);
    
    // ВАРИАНТ 2: если фронтенд стучится по /api/leaderboard, раскомментируйте эту строку
    // и закомментируйте строку выше
    // app.use('/api', router);
};