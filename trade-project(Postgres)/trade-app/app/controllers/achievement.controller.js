// app/controllers/achievement.controller.js
const db = require("../models");
const User = db.user;
const Achievement = db.achievement;

/**
 * Получить все достижения с прогрессом текущего пользователя
 * GET /api/achievements/user
 */
exports.getUserAchievements = async (req, res) => {
  try {
    const userId = req.session.userId;
    
    console.log(`🔍 Запрос достижений для пользователя ID: ${userId}`);
    
    if (!userId) {
      console.log("❌ userId не найден в сессии");
      return res.status(401).json({ error: "Неавторизован" });
    }

    // Получаем пользователя с его картинами
    const user = await User.findByPk(userId, {
      include: [{ model: db.picture, as: 'pictures' }]
    });

    if (!user) {
      console.log(`❌ Пользователь с ID ${userId} не найден`);
      return res.status(404).json({ error: "Пользователь не найден" });
    }

    console.log(`✅ Пользователь найден: ${user.username}, баланс: ${user.balance}, картин: ${user.pictures?.length || 0}`);

    // Получаем все достижения в системе
    const allAchievements = await Achievement.findAll({
      order: [['conditionType', 'ASC'], ['conditionValue', 'ASC']]
    });
    
    console.log(`📊 Всего достижений в базе: ${allAchievements.length}`);
    
    // Получаем достижения пользователя через ассоциацию
    const userAchievements = await user.getAchievements();
    const userAchIds = userAchievements.map(a => a.id);
    
    console.log(`🏆 Получено пользователем: ${userAchIds.length} достижений`);

    // Формируем отчет о прогрессе по каждому достижению
    const progressReport = allAchievements.map(ach => {
      let currentVal = 0;
      
      // Определяем текущее значение в зависимости от типа условия
      if (ach.conditionType === 'BALANCE') {
        currentVal = Number(user.balance) || 0;
      } else if (ach.conditionType === 'PICS_COUNT') {
        currentVal = user.pictures?.length || 0;
      }

      // Рассчитываем процент (не более 100%)
      const targetVal = Number(ach.conditionValue);
      const percent = targetVal > 0 
        ? Math.min(Math.round((currentVal / targetVal) * 100), 100)
        : 0;

      return {
        id: ach.id,
        name: ach.name,
        description: ach.description,
        icon: ach.icon || '🏆',
        conditionType: ach.conditionType,
        unlocked: userAchIds.includes(ach.id),
        currentProgress: currentVal,
        targetValue: targetVal,
        progressPercent: percent,
        earnedAt: userAchIds.includes(ach.id) 
          ? userAchievements.find(a => a.id === ach.id)?.user_achievements?.createdAt 
          : null
      };
    });

    // Добавляем статистику
    const earnedCount = userAchIds.length;
    const totalCount = allAchievements.length;
    const completionPercentage = totalCount > 0 
      ? Math.round((earnedCount / totalCount) * 100) 
      : 0;

    res.json({
      earnedCount: earnedCount,
      totalCount: totalCount,
      completionPercentage: completionPercentage,
      achievements: progressReport
    });
    
  } catch (error) {
    console.error('❌ Ошибка при получении достижений:', error);
    res.status(500).json({ 
      error: "Ошибка при получении достижений",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Получить все доступные достижения в системе (без прогресса пользователя)
 * GET /api/achievements/all
 */
exports.getAllAchievements = async (req, res) => {
  try {
    const userId = req.session.userId;
    console.log(`🔍 Запрос списка всех достижений от пользователя ID: ${userId}`);
    
    const achievements = await Achievement.findAll({
      order: [['conditionType', 'ASC'], ['conditionValue', 'ASC']]
    });
    
    console.log(`📊 Отправляем ${achievements.length} достижений`);
    
    res.json({
      count: achievements.length,
      achievements: achievements
    });
  } catch (error) {
    console.error('❌ Ошибка при получении списка достижений:', error);
    res.status(500).json({ 
      error: "Ошибка при получении списка достижений",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Получить детальный прогресс пользователя по достижениям
 * GET /api/achievements/progress
 */
exports.getAchievementProgress = async (req, res) => {
  try {
    const userId = req.session.userId;
    
    if (!userId) {
      return res.status(401).json({ error: "Неавторизован" });
    }

    const user = await User.findByPk(userId, {
      include: [
        { model: db.picture, as: 'pictures' },
        { model: Achievement, as: 'achievements' }
      ]
    });

    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден" });
    }

    const allAchievements = await Achievement.findAll();
    const userAchievementIds = user.achievements.map(a => a.id);

    const progress = allAchievements.map(ach => {
      let current = 0;
      let target = Number(ach.conditionValue);
      
      if (ach.conditionType === 'BALANCE') {
        current = Number(user.balance);
      } else if (ach.conditionType === 'PICS_COUNT') {
        current = user.pictures.length;
      }

      return {
        id: ach.id,
        name: ach.name,
        description: ach.description,
        conditionType: ach.conditionType,
        conditionValue: ach.conditionValue,
        icon: ach.icon,
        current: current,
        target: target,
        progress: Math.min(100, Math.floor((current / target) * 100)),
        earned: userAchievementIds.includes(ach.id)
      };
    });

    res.json({
      earnedCount: userAchievementIds.length,
      totalCount: allAchievements.length,
      progress: progress
    });
  } catch (error) {
    console.error('❌ Ошибка при получении прогресса:', error);
    res.status(500).json({ 
      error: "Ошибка при получении прогресса",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * ВНУТРЕННИЙ МЕТОД: Проверить и назначить достижения пользователю
 * Вызывается из других контроллеров (trade.controller.js)
 */
exports.checkAndAssign = async (userId) => {
  try {
    console.log(`🏆 Проверка достижений для пользователя ${userId}...`);
    
    const user = await User.findByPk(userId, {
      include: [
        { model: db.picture, as: 'pictures' },
        { model: Achievement, as: 'achievements' }
      ]
    });

    if (!user) {
      console.log(`⚠️ Пользователь ${userId} не найден при проверке достижений`);
      return;
    }

    const allAchievements = await Achievement.findAll();
    const currentIds = user.achievements.map(a => a.id);
    let newAchievements = [];

    for (const ach of allAchievements) {
      // Пропускаем уже полученные достижения
      if (currentIds.includes(ach.id)) continue;

      let conditionMet = false;
      
      // Проверяем условие BALANCE
      if (ach.conditionType === 'BALANCE') {
        const userBalance = Number(user.balance);
        const targetBalance = Number(ach.conditionValue);
        conditionMet = userBalance >= targetBalance;
      }
      
      // Проверяем условие PICS_COUNT
      if (ach.conditionType === 'PICS_COUNT') {
        const picturesCount = user.pictures?.length || 0;
        conditionMet = picturesCount >= ach.conditionValue;
      }

      // Если условие выполнено - выдаем достижение
      if (conditionMet) {
        await user.addAchievement(ach);
        newAchievements.push(ach);
        console.log(`🏆 Игрок ${user.username} получил достижение: ${ach.name}`);
      }
    }

    if (newAchievements.length > 0) {
      console.log(`✅ Пользователь ${user.username} получил ${newAchievements.length} новых достижений!`);
    }

    return newAchievements;
  } catch (error) {
    console.error('❌ Ошибка при проверке достижений:', error);
  }
};