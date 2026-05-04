const db = require("../models");

const ACHIEVEMENTS = [
    { id: 'collector_10', title: 'Начинающий коллекционер', description: 'Собрать 10 картин', condition: (stats) => stats.picsCount >= 10 },
    { id: 'time_traveler', title: 'Путешественник во времени', description: 'Купить картину эпохи Античность', condition: (stats) => stats.hasAntiquity },
    { id: 'millionaire', title: 'Миллионер', description: 'Достичь баланса 1 000 000 ₽', condition: (stats) => stats.balance >= 1000000 },
    { id: 'giant_lover', title: 'Любитель гигантов', description: 'Владеть 3 монументальными полотнами', condition: (stats) => stats.giantCount >= 3 }
];

exports.checkAchievements = async (userId) => {
    const user = await db.user.findByPk(userId, { include: ['pictures'] });
    const stats = {
        picsCount: user.pictures.length,
        balance: Number(user.balance),
        hasAntiquity: user.pictures.some(p => p.era === 'Antiquity'),
        giantCount: user.pictures.filter(p => p.sizeCategory === 'Монументальное полотно').length
    };

    for (const ach of ACHIEVEMENTS) {
        if (ach.condition(stats)) {
            // Здесь будет логика записи в таблицу UserAchievements (создадим на след. шаге)
            console.log(`🏆 Пользователь ${user.username} получил достижение: ${ach.title}`);
        }
    }
};