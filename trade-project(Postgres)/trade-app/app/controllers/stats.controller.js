// app/controllers/stats.controller.js
// ИСПРАВЛЕНО: переписаны запросы с использованием подзапросов для корректной работы с PostgreSQL
const db = require("../models");
const User = db.user;
const Picture = db.picture;
const { Sequelize } = db;

exports.getLeaderboard = async (req, res) => {
  try {
    // 1. Самые богатые (по текущему балансу)
    // Самый простой запрос - работает без проблем
    const richest = await User.findAll({
      attributes: ['username', 'balance'],
      order: [['balance', 'DESC']],
      limit: 5,
      raw: true
    });

    // 2. Коллекционеры (по количеству картин)
    // ИСПРАВЛЕНО: используем подзапрос вместо JOIN + GROUP BY
    const collectors = await User.findAll({
      attributes: [
        'username',
        [
          Sequelize.literal(`(
            SELECT COUNT(*)
            FROM "pictures" AS "picture"
            WHERE "picture"."userId" = "User"."id"
          )`),
          'picsCount'
        ]
      ],
      where: Sequelize.literal(`(
        SELECT COUNT(*)
        FROM "pictures" AS "picture"
        WHERE "picture"."userId" = "User"."id"
      ) > 0`),
      order: [[Sequelize.literal('"picsCount"'), 'DESC']],
      limit: 5,
      raw: true
    });

    // 3. Бизнесмены (по суммарному yieldRate — пассивному доходу)
    // ИСПРАВЛЕНО: используем подзапрос для суммирования доходности
    const earners = await User.findAll({
      attributes: [
        'username',
        [
          Sequelize.literal(`(
            SELECT COALESCE(SUM("picture"."yieldRate"), 0)
            FROM "pictures" AS "picture"
            WHERE "picture"."userId" = "User"."id"
          )`),
          'totalYield'
        ]
      ],
      where: Sequelize.literal(`(
        SELECT COALESCE(SUM("picture"."yieldRate"), 0)
        FROM "pictures" AS "picture"
        WHERE "picture"."userId" = "User"."id"
      ) > 0`),
      order: [[Sequelize.literal('"totalYield"'), 'DESC']],
      limit: 5,
      raw: true
    });

    // Если нет данных для коллекционеров или бизнесменов, возвращаем пустые массивы
    res.json({
      richest: richest || [],
      collectors: collectors || [],
      earners: earners || []
    });

  } catch (error) {
    console.error('❌ Ошибка в лидербордах:', error);
    res.status(500).json({ 
      error: "Ошибка при получении списка лидеров",
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};