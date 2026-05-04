// app/seeders/init-achievements.js
const db = require("../models");
const Achievement = db.achievement;

const achievementsData = [
    // Достижения по количеству картин (PICS_COUNT)
    {
        name: 'Начинающий коллекционер',
        description: 'Купить первую картину',
        conditionType: 'PICS_COUNT',
        conditionValue: 1,
        icon: '🖼️'
    },
    {
        name: 'Ценитель искусства',
        description: 'Купить 5 картин',
        conditionType: 'PICS_COUNT',
        conditionValue: 5,
        icon: '🎨'
    },
    {
        name: 'Коллекционер',
        description: 'Купить 10 картин',
        conditionType: 'PICS_COUNT',
        conditionValue: 10,
        icon: '🏛️'
    },
    {
        name: 'Магнат искусства',
        description: 'Купить 25 картин',
        conditionType: 'PICS_COUNT',
        conditionValue: 25,
        icon: '👑'
    },
    {
        name: 'Легендарный коллекционер',
        description: 'Купить 50 картин',
        conditionType: 'PICS_COUNT',
        conditionValue: 50,
        icon: '💎'
    },
    
    // Достижения по балансу (BALANCE)
    {
        name: 'Первые деньги',
        description: 'Накопить 1 000 монет',
        conditionType: 'BALANCE',
        conditionValue: 1000,
        icon: '💰'
    },
    {
        name: 'Зажиточный',
        description: 'Накопить 5 000 монет',
        conditionType: 'BALANCE',
        conditionValue: 5000,
        icon: '💵'
    },
    {
        name: 'Богач',
        description: 'Накопить 10 000 монет',
        conditionType: 'BALANCE',
        conditionValue: 10000,
        icon: '💎'
    },
    {
        name: 'Миллионер',
        description: 'Накопить 50 000 монет',
        conditionType: 'BALANCE',
        conditionValue: 50000,
        icon: '🏦'
    },
    {
        name: 'Олигарх',
        description: 'Накопить 100 000 монет',
        conditionType: 'BALANCE',
        conditionValue: 100000,
        icon: '💰💰'
    }
];

async function initAchievements() {
    try {
        const count = await Achievement.count();
        
        if (count === 0) {
            console.log('📦 База достижений пуста. Добавляем начальные достижения...');
            
            for (const ach of achievementsData) {
                await Achievement.create(ach);
                console.log(`   ✅ Добавлено: ${ach.name}`);
            }
            
            console.log(`✅ Успешно добавлено ${achievementsData.length} достижений!`);
        } else {
            console.log(`📊 В базе уже есть ${count} достижений. Пропускаем инициализацию.`);
        }
    } catch (error) {
        console.error('❌ Ошибка при инициализации достижений:', error);
    }
}

module.exports = initAchievements;