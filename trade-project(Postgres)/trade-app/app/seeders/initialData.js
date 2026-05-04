// app/seeders/initialData.js
const db = require('../models');
const bcrypt = require('bcrypt');

const { parseGalleryImagesFile } = require('./parseGalleryImagesFile');

// Коллекция из PictureBankAPI (data/gallery_images_20260504_163501.txt, 100 изображений)
const picturesData = parseGalleryImagesFile('gallery_images_20260504_163501.txt');

async function seedInitialData() {
    try {
        console.log("🌱 Начинаем глубокое наполнение базы данными...");
        console.log(`📊 Загружено ${picturesData.length} картин (PictureBankAPI → data/gallery_images_20260504_163501.txt)`);

        // 1. Создаем авторов (если их нет)
        const uniqueArtists = [...new Set(picturesData.map(p => p.artist))];
        console.log(`🎨 Уникальных художников: ${uniqueArtists.length}`);

        const artistMap = new Map(); // Для хранения соответствия имя -> id
        
        for (const artistName of uniqueArtists) {
            try {
                const [artist, created] = await db.artist.findOrCreate({
                    where: { name: artistName },
                    defaults: { 
                        name: artistName, 
                        bio: `Работы художника представлены в галерее` 
                    }
                });
                artistMap.set(artistName, artist.id);
                if (created) {
                    console.log(`   ✅ Создан художник: ${artistName}`);
                }
            } catch (error) {
                console.log(`   ⚠️ Ошибка при создании художника ${artistName}: ${error.message}`);
            }
        }

        // 2. Создаем пользователей с ЛАТИНСКИМИ именами
        console.log("👤 Создание пользователей...");
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        
        const usersData = [
            { 
                username: 'Admin', 
                password: '111111',
                role: 'admin', 
                balance: 10000000,
                email: 'admin@artgallery.com'
            },
            { 
                username: 'AnnaNovice', 
                password: hashedPassword, 
                role: 'user', 
                balance: 2500,
                email: 'anna@mail.ru'
            },
            { 
                username: 'VasyaCollector', 
                password: hashedPassword, 
                role: 'user', 
                balance: 8000,
                email: 'vasya@mail.ru'
            },
            { 
                username: 'PetrRich', 
                password: hashedPassword, 
                role: 'user', 
                balance: 15000,
                email: 'petr@mail.ru'
            },
            { 
                username: 'ElenaMillionaire', 
                password: hashedPassword, 
                role: 'user', 
                balance: 60000,
                email: 'elena@mail.ru'
            },
            { 
                username: 'IgorOligarch', 
                password: hashedPassword, 
                role: 'user', 
                balance: 120000,
                email: 'igor@mail.ru'
            },
            { 
                username: 'MariaLegend', 
                password: hashedPassword, 
                role: 'user', 
                balance: 500000,
                email: 'maria@mail.ru'
            }
        ];

        const createdUsers = [];
        for (const u of usersData) {
            try {
                const [user, created] = await db.user.findOrCreate({
                    where: { username: u.username },
                    defaults: u
                });
                if (created) {
                    console.log(`   ✅ Создан пользователь: ${u.username} (баланс: ${u.balance} ₽)`);
                } else {
                    console.log(`   📌 Пользователь уже существует: ${u.username}`);
                    await user.update({ balance: u.balance });
                }
                createdUsers.push(user);
            } catch (error) {
                console.log(`   ❌ Ошибка при создании ${u.username}: ${error.message}`);
            }
        }

        // Получаем ID пользователей
        const adminUser = createdUsers.find(u => u.username === 'Admin');
        const anna = createdUsers.find(u => u.username === 'AnnaNovice');
        const vasya = createdUsers.find(u => u.username === 'VasyaCollector');
        const petr = createdUsers.find(u => u.username === 'PetrRich');
        const elena = createdUsers.find(u => u.username === 'ElenaMillionaire');
        const igor = createdUsers.find(u => u.username === 'IgorOligarch');
        const maria = createdUsers.find(u => u.username === 'MariaLegend');

        // 3. Распределение картин по пользователям (ровно 100 штук)
        console.log("🎨 Создание картин из файла...");

        const userPictureCounts = [
            { user: anna, count: 1, name: 'AnnaNovice' },
            { user: vasya, count: 4, name: 'VasyaCollector' },
            { user: petr, count: 10, name: 'PetrRich' },
            { user: elena, count: 20, name: 'ElenaMillionaire' },
            { user: igor, count: 30, name: 'IgorOligarch' },
            { user: maria, count: 35, name: 'MariaLegend' },
            { user: adminUser, count: 0, name: 'Admin' }
        ];

        const totalNeeded = userPictureCounts.reduce((sum, item) => sum + item.count, 0);
        console.log(`   📊 Всего будет создано: ${totalNeeded} картин`);

        let imageIndex = 0;
        let totalCreated = 0;

        for (const { user, count, name } of userPictureCounts) {
            if (!user) {
                console.log(`   ⚠️ Пользователь ${name} не найден, пропускаем`);
                continue;
            }
            
            let createdCount = 0;
            for (let i = 0; i < count && imageIndex < picturesData.length; i++) {
                const pictureInfo = picturesData[imageIndex];
                const artistId = artistMap.get(pictureInfo.artist);
                
                if (!artistId) {
                    console.log(`      ⚠️ Художник ${pictureInfo.artist} не найден, пропускаем картину`);
                    imageIndex++;
                    continue;
                }
                
                try {
                    const pictureData = {
                        title: pictureInfo.title.substring(0, 100), // Обрезаем длинные названия
                        artistId: artistId,
                        userId: user.id,
                        imageUrl: pictureInfo.url,
                        price: Math.floor(1000 + Math.random() * 9000),
                        yieldRate: Math.floor(10 + Math.random() * 90),
                        era: ["Ренессанс", "Барокко", "Импрессионизм", "Постимпрессионизм", "Классицизм", "Современность"][Math.floor(Math.random() * 6)],
                        style: ["Классика", "Модерн", "Абстракция", "Реализм", "Экспрессионизм"][Math.floor(Math.random() * 5)],
                        sizeCategory: ["Стандарт", "Большой формат", "Миниатюра", "Монументальное полотно"][Math.floor(Math.random() * 4)],
                        focusY: 50,
                        description: `Автор: ${pictureInfo.artist}`,
                        onSale: Math.random() > 0.8,
                        lastHarvest: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000),
                        totalEarned: Math.floor(Math.random() * 1000),
                        timesSold: Math.floor(Math.random() * 3)
                    };

                    await db.picture.findOrCreate({
                        where: { title: pictureData.title, userId: user.id },
                        defaults: pictureData
                    });
                    
                    createdCount++;
                    totalCreated++;
                } catch (error) {
                    console.log(`      ❌ Ошибка при создании картины "${pictureInfo.title}": ${error.message}`);
                }
                imageIndex++;
            }
            if (count > 0) {
                console.log(`   ✅ Пользователю ${name} добавлено ${createdCount} картин`);
            }
        }

        // 4. Создаем достижения (если их нет)
        console.log("🏆 Проверка достижений...");
        
        const achievementsData = [
            { name: 'Начинающий коллекционер', description: 'Купить первую картину', conditionType: 'PICS_COUNT', conditionValue: 1, icon: '🖼️' },
            { name: 'Ценитель искусства', description: 'Купить 5 картин', conditionType: 'PICS_COUNT', conditionValue: 5, icon: '🎨' },
            { name: 'Коллекционер', description: 'Купить 10 картин', conditionType: 'PICS_COUNT', conditionValue: 10, icon: '🏛️' },
            { name: 'Магнат искусства', description: 'Купить 25 картин', conditionType: 'PICS_COUNT', conditionValue: 25, icon: '👑' },
            { name: 'Легендарный коллекционер', description: 'Купить 50 картин', conditionType: 'PICS_COUNT', conditionValue: 50, icon: '💎' },
            { name: 'Первые деньги', description: 'Накопить 1 000 монет', conditionType: 'BALANCE', conditionValue: 1000, icon: '💰' },
            { name: 'Зажиточный', description: 'Накопить 5 000 монет', conditionType: 'BALANCE', conditionValue: 5000, icon: '💵' },
            { name: 'Богач', description: 'Накопить 10 000 монет', conditionType: 'BALANCE', conditionValue: 10000, icon: '💎' },
            { name: 'Миллионер', description: 'Накопить 50 000 монет', conditionType: 'BALANCE', conditionValue: 50000, icon: '🏦' },
            { name: 'Олигарх', description: 'Накопить 100 000 монет', conditionType: 'BALANCE', conditionValue: 100000, icon: '💰💰' }
        ];

        for (const ach of achievementsData) {
            await db.achievement.findOrCreate({
                where: { name: ach.name, conditionType: ach.conditionType },
                defaults: ach
            });
        }

        // 5. Назначаем достижения пользователям
        console.log("🏅 Назначение достижений пользователям...");
        
        const allAchievements = await db.achievement.findAll();
        
        for (const user of createdUsers) {
            if (!user) continue;
            
            const picturesCount = await db.picture.count({ where: { userId: user.id } });
            const balance = Number(user.balance);
            let earnedCount = 0;
            
            console.log(`   📊 ${user.username}: ${picturesCount} картин, ${balance} ₽`);
            
            for (const ach of allAchievements) {
                let shouldHave = false;
                
                if (ach.conditionType === 'PICS_COUNT') {
                    shouldHave = picturesCount >= Number(ach.conditionValue);
                } else if (ach.conditionType === 'BALANCE') {
                    shouldHave = balance >= Number(ach.conditionValue);
                }
                
                if (shouldHave) {
                    const hasAchievement = await db.sequelize.query(
                        `SELECT * FROM user_achievements WHERE "userId" = :userId AND "achievementId" = :achievementId`,
                        {
                            replacements: { userId: user.id, achievementId: ach.id },
                            type: db.sequelize.QueryTypes.SELECT
                        }
                    );
                    
                    if (hasAchievement.length === 0) {
                        await db.sequelize.query(
                            `INSERT INTO user_achievements ("userId", "achievementId", "createdAt", "updatedAt") 
                             VALUES (:userId, :achievementId, NOW(), NOW())`,
                            {
                                replacements: { userId: user.id, achievementId: ach.id },
                                type: db.sequelize.QueryTypes.INSERT
                            }
                        );
                        console.log(`      🏆 ${user.username} получил достижение: ${ach.name}`);
                        earnedCount++;
                    }
                }
            }
            
            if (earnedCount > 0) {
                console.log(`   ✅ ${user.username} получил ${earnedCount} новых достижений!`);
            }
        }

        console.log("✅ База успешно наполнена данными!");
        console.log("📊 ИТОГОВАЯ СТАТИСТИКА:");
        console.log(`   👤 Пользователей: ${createdUsers.length}`);
        console.log(`   🎨 Картин создано: ${totalCreated} из ${picturesData.length}`);
        console.log(`   🏆 Достижений: ${achievementsData.length}`);
        
    } catch (error) {
        console.error("❌ Ошибка при наполнении базы:", error);
    }
}

module.exports = seedInitialData;