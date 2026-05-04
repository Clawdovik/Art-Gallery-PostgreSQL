// app/routes/trade.routes.js - ИСПРАВЛЕННАЯ версия
module.exports = app => {
    const trade = require("../controllers/trade.controller.js");
    const { ensureAuthenticated } = require("../middleware/auth.middleware");
    const router = require("express").Router();

    // Все торговые операции требуют входа в систему
    router.use(ensureAuthenticated);

    // Купить картину
    router.post("/buy/:id", trade.buyPicture);
    
    // Собрать доход с конкретной картины (harvestYield, а не harvestIncome)
    router.post("/harvest/:id", trade.harvestYield);
    
    // Собрать доход со всех своих картин (harvestAll, а не harvestAllIncome)
    router.post("/harvest-all", trade.harvestAll);

    // Выставить на продажу / снять с продажи
    router.put("/sell/:id", trade.toggleSale);
    
    // Снять с продажи (отдельный эндпоинт)
    router.put("/cancel-sale/:id", trade.cancelSale);
    
    // Получить картины на продаже (рынок)
    router.get("/marketplace", trade.getMarketplace);
    
    // Получить статистику торговли пользователя
    router.get("/stats", trade.getUserTradeStats);

    app.use('/api/trade', router);
};