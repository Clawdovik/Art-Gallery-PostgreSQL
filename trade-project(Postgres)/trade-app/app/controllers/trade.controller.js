// app/controllers/trade.controller.js - ПОЛНАЯ ИСПРАВЛЕННАЯ версия с поддержкой дробного дохода и достижений
const db = require("../models");
const User = db.user;
const Picture = db.picture;
const { Sequelize } = db;

// Импортируем контроллер достижений
const achievementController = require("./achievement.controller.js");

// 1. Купить картину - транзакция с сериализуемой изоляцией
exports.buyPicture = async (req, res) => {
    const t = await db.sequelize.transaction({
        isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.SERIALIZABLE
    });
    try {
        const picture = await Picture.findByPk(req.params.id, { transaction: t });
        const buyer = await User.findByPk(req.session.userId, { transaction: t });

        if (!picture) {
            await t.rollback();
            return res.status(404).json({ error: "Картина не найдена" });
        }
        
        if (!buyer) {
            await t.rollback();
            return res.status(404).json({ error: "Покупатель не найден" });
        }
        
        if (!picture.onSale) {
            await t.rollback();
            return res.status(400).json({ error: "Картина не продается" });
        }
        
        // Исправленная проверка баланса с явным приведением типов
        const buyerBalance = Number(buyer.balance);
        const picturePrice = Number(picture.price);

        if (isNaN(buyerBalance) || isNaN(picturePrice)) {
            await t.rollback();
            return res.status(500).json({ error: "Ошибка формата финансовых данных" });
        }

        if (buyerBalance < picturePrice) {
            await t.rollback();
            return res.status(400).json({ error: "Недостаточно средств на балансе!" });
        }
        
        if (picture.userId === buyer.id) {
            await t.rollback();
            return res.status(400).json({ error: "Нельзя купить свою же картину" });
        }
        
        const seller = await User.findByPk(picture.userId, { transaction: t });
        
        if (!seller) {
            await t.rollback();
            return res.status(404).json({ error: "Продавец не найден" });
        }
        
        // Используем атомарные операции для обновления баланса
        await buyer.decrement('balance', { by: picturePrice, transaction: t });
        await seller.increment('balance', { by: picturePrice, transaction: t });
        
        // Получаем обновленные данные покупателя для проверки
        await buyer.reload({ transaction: t });
        const buyerNewBalance = buyer.balance;
        
        await picture.update({ 
            userId: buyer.id, 
            onSale: false,
            lastHarvest: new Date(), // Сбрасываем таймер дохода для нового владельца
            timesSold: (picture.timesSold || 0) + 1
        }, { transaction: t });
        
        await t.commit();
        
        // 🏆 АСИНХРОННАЯ ПРОВЕРКА ДОСТИЖЕНИЙ - не блокирует ответ пользователю
        // Проверяем достижения для покупателя (баланс изменился, количество картин увеличилось)
        achievementController.checkAndAssign(buyer.id).catch(err => {
            console.error('❌ Ошибка при проверке достижений после покупки:', err);
        });
        
        // Также проверяем достижения для продавца (у него изменился баланс)
        achievementController.checkAndAssign(seller.id).catch(err => {
            console.error('❌ Ошибка при проверке достижений продавца:', err);
        });
        
        res.json({ 
            message: "Покупка совершена успешно!",
            pictureId: picture.id,
            newBalance: buyerNewBalance,
            seller: seller.username,
            price: picture.price
        });
    } catch (error) {
        console.error('❌ Ошибка при покупке картины:', error);
        await t.rollback();
        res.status(500).json({ 
            error: "Ошибка при покупке картины",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 2. Собрать доход с одной картины (используем метод calculateAccumulatedIncome)
// ИСПРАВЛЕНО: теперь собирает дробный доход
exports.harvestYield = async (req, res) => {
    try {
        const picture = await Picture.findByPk(req.params.id);
        
        if (!picture) {
            return res.status(404).json({ error: "Картина не найдена" });
        }
        
        if (picture.userId !== req.session.userId) {
            return res.status(403).json({ error: "Не ваша картина" });
        }
        
        // Используем метод из модели для расчета дохода (с дробными минутами)
        let income = 0;
        if (typeof picture.calculateAccumulatedIncome === 'function') {
            income = picture.calculateAccumulatedIncome();
        } else {
            // Фолбэк расчет: yieldRate * минуты с последнего сбора (без Math.floor!)
            const now = new Date();
            const lastHarvest = picture.lastHarvest ? new Date(picture.lastHarvest) : new Date();
            // ИСПРАВЛЕНО: убрали Math.floor для поддержки дробных минут
            const minutesPassed = Math.max(0, (now - lastHarvest) / (1000 * 60));
            income = parseFloat(picture.yieldRate || 0) * minutesPassed;
        }
        
        if (income <= 0) {
            return res.status(400).json({ error: "Пока нечего собирать" });
        }
        
        const user = await User.findByPk(req.session.userId);
        const newBalance = parseFloat(user.balance || 0) + income;
        
        // Обновляем баланс и время последнего сбора
        await user.update({ balance: newBalance });
        await picture.update({ 
            lastHarvest: new Date(),
            totalEarned: parseFloat(picture.totalEarned || 0) + income
        });
        
        // 🏆 ПРОВЕРКА ДОСТИЖЕНИЙ после изменения баланса
        achievementController.checkAndAssign(user.id).catch(err => {
            console.error('❌ Ошибка при проверке достижений после сбора дохода:', err);
        });
        
        res.json({ 
            earned: income,
            newBalance: newBalance,
            pictureTitle: picture.title,
            message: `Собрано ${income.toFixed(2)} ₽ с картины "${picture.title}"`
        });
    } catch (error) {
        console.error('❌ Ошибка при сборе дохода:', error);
        res.status(500).json({ 
            error: "Ошибка при сборе дохода",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 3. Собрать доход со всех картин (исправленная версия)
// ИСПРАВЛЕНО: теперь собирает дробный доход
exports.harvestAll = async (req, res) => {
    const t = await db.sequelize.transaction();
    try {
        const userId = req.session.userId;
        const user = await User.findByPk(userId, { transaction: t });
        
        if (!user) {
            await t.rollback();
            return res.status(404).json({ error: "Пользователь не найден" });
        }
        
        const pictures = await Picture.findAll({
            where: { userId: userId },
            transaction: t
        });
        
        let totalEarned = 0;
        const updatedPictures = [];
        
        for (const picture of pictures) {
            let income = 0;
            if (typeof picture.calculateAccumulatedIncome === 'function') {
                income = picture.calculateAccumulatedIncome();
            } else {
                // Фолбэк расчет (без Math.floor!)
                const now = new Date();
                const lastHarvest = picture.lastHarvest ? new Date(picture.lastHarvest) : new Date();
                // ИСПРАВЛЕНО: убрали Math.floor для поддержки дробных минут
                const minutesPassed = Math.max(0, (now - lastHarvest) / (1000 * 60));
                income = parseFloat(picture.yieldRate || 0) * minutesPassed;
            }
            
            if (income > 0) {
                totalEarned += income;
                picture.lastHarvest = new Date();
                picture.totalEarned = parseFloat(picture.totalEarned || 0) + income;
                updatedPictures.push(picture);
            }
        }
        
        if (totalEarned <= 0) {
            await t.rollback();
            return res.status(400).json({ error: "Пока нечего собирать" });
        }
        
        // Обновляем баланс пользователя
        const newBalance = parseFloat(user.balance || 0) + totalEarned;
        await user.update({ balance: newBalance }, { transaction: t });
        
        // Сохраняем все обновленные картины
        for (const picture of updatedPictures) {
            await picture.save({ transaction: t });
        }
        
        await t.commit();
        
        // 🏆 ПРОВЕРКА ДОСТИЖЕНИЙ после массового сбора дохода
        achievementController.checkAndAssign(userId).catch(err => {
            console.error('❌ Ошибка при проверке достижений после массового сбора:', err);
        });
        
        res.json({ 
            totalEarned: totalEarned,
            newBalance: newBalance,
            picturesCount: updatedPictures.length,
            message: `Собрано ${totalEarned.toFixed(2)} ₽ с ${updatedPictures.length} картин`
        });
    } catch (error) {
        console.error('❌ Ошибка при сборе всего дохода:', error);
        await t.rollback();
        res.status(500).json({ 
            error: "Ошибка при сборе дохода",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 4. Выставить/снять с продажи
exports.toggleSale = async (req, res) => {
    try {
        const picture = await Picture.findByPk(req.params.id);
        
        if (!picture) {
            return res.status(404).json({ error: "Картина не найдена" });
        }
        
        if (picture.userId !== req.session.userId) {
            return res.status(403).json({ error: "Не ваша картина" });
        }
        
        const newSaleStatus = !picture.onSale;
        const price = req.body.price || picture.price;
        
        await picture.update({ 
            onSale: newSaleStatus,
            price: newSaleStatus ? price : picture.price
        });
        
        res.json({ 
            message: newSaleStatus ? "Картина выставлена на продажу" : "Картина снята с продажи",
            onSale: newSaleStatus,
            price: price
        });
    } catch (error) {
        console.error('❌ Ошибка при изменении статуса продажи:', error);
        res.status(500).json({ 
            error: "Ошибка при изменении статуса продажи",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 5. Снять с продажи (отдельный метод)
exports.cancelSale = async (req, res) => {
    try {
        const picture = await Picture.findByPk(req.params.id);
        
        if (!picture) {
            return res.status(404).json({ error: "Картина не найдена" });
        }
        
        if (picture.userId !== req.session.userId) {
            return res.status(403).json({ error: "Не ваша картина" });
        }
        
        if (!picture.onSale) {
            return res.status(400).json({ error: "Картина уже не продается" });
        }
        
        await picture.update({ onSale: false });
        
        res.json({ 
            message: "Картина снята с продажи",
            onSale: false
        });
    } catch (error) {
        console.error('❌ Ошибка при снятии с продажи:', error);
        res.status(500).json({ 
            error: "Ошибка при снятии с продажи",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 6. Получить картины на продаже (рынок)
exports.getMarketplace = async (req, res) => {
    try {
        const pictures = await Picture.findAll({
            where: { onSale: true },
            include: [{
                model: User,
                as: 'owner',
                attributes: ['id', 'username', 'balance']
            }],
            order: [['createdAt', 'DESC']]
        });
        
        res.json(pictures);
    } catch (error) {
        console.error('❌ Ошибка при получении картин на продаже:', error);
        res.status(500).json({ 
            error: "Ошибка при получении картин на продаже",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// 7. Получить статистику торговли пользователя
// ИСПРАВЛЕНО: теперь правильно считает доступный доход с дробными минутами и проверяет существование пользователя
exports.getUserTradeStats = async (req, res) => {
    try {
        const userId = req.session.userId;
        
        // 1. ПРОВЕРКА: Если в сессии нет ID
        if (!userId) {
            return res.status(401).json({ error: "Неавторизован" });
        }

        const user = await User.findByPk(userId);
        
        // 2. КРИТИЧЕСКАЯ ПРОВЕРКА: Если пользователь не найден в БД (id из сессии не существует)
        if (!user) {
            console.warn(`⚠️ Сессия активна для ID ${userId}, но пользователь в БД не найден.`);
            
            // Принудительно очищаем сессию, так как она невалидна
            req.session.destroy((err) => {
                if (err) {
                    console.error('Ошибка при уничтожении сессии:', err);
                }
            });
            
            return res.status(404).json({ 
                error: "Пользователь удален или не существует. Войдите заново.",
                sessionCleared: true
            });
        }

        const pictures = await Picture.findAll({
            where: { userId: userId }
        });
        
        const onSaleCount = pictures.filter(p => p.onSale).length;
        const totalYieldRate = pictures.reduce((sum, p) => sum + parseFloat(p.yieldRate || 0), 0);
        const totalEarned = pictures.reduce((sum, p) => sum + parseFloat(p.totalEarned || 0), 0);
        const totalValue = pictures.reduce((sum, p) => sum + parseFloat(p.price || 0), 0);
        
        // Рассчитываем доступный доход для сбора (с дробными минутами)
        let availableIncome = 0;
        for (const picture of pictures) {
            if (typeof picture.calculateAccumulatedIncome === 'function') {
                availableIncome += picture.calculateAccumulatedIncome();
            } else {
                // Фолбэк расчет (без Math.floor!)
                const now = new Date();
                const lastHarvest = picture.lastHarvest ? new Date(picture.lastHarvest) : new Date();
                // ИСПРАВЛЕНО: убрали Math.floor для поддержки дробных минут
                const minutesPassed = Math.max(0, (now - lastHarvest) / (1000 * 60));
                availableIncome += parseFloat(picture.yieldRate || 0) * minutesPassed;
            }
        }
        
        res.json({
            userId: userId,
            balance: user.balance || 0,
            picturesCount: pictures.length,
            onSaleCount: onSaleCount,
            incomePerMinute: totalYieldRate,
            totalEarned: totalEarned,
            totalValue: totalValue,
            availableIncome: availableIncome,
            username: user.username
        });
    } catch (error) {
        console.error('❌ Ошибка при получении статистики:', error);
        res.status(500).json({ 
            error: "Ошибка при получении статистики",
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};