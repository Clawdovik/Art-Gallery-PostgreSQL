// app/routes/achievements.routes.js
module.exports = app => {
    const achievements = require("../controllers/achievement.controller.js");
    const { ensureAuthenticated } = require("../middleware/auth.middleware");
    const router = require("express").Router();

    // Защищаем роут: только залогиненный пользователь видит свой прогресс
    router.get("/user", ensureAuthenticated, achievements.getUserAchievements);
    
    // ДОБАВЛЯЕМ: маршрут для получения всех достижений (тоже защищенный)
    router.get("/all", ensureAuthenticated, achievements.getAllAchievements);
    
    // ДОБАВЛЯЕМ: альтернативный маршрут для прогресса (опционально)
    router.get("/progress", ensureAuthenticated, achievements.getAchievementProgress);

    // Вешаем роутер на путь /api/achievements
    app.use('/api/achievements', router);
};