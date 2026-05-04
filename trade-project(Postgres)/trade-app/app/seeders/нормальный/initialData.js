// app/seeders/initialData.js
const db = require('../models');

async function seedInitialData() {
    try {
        console.log("🌱 Начинаем глубокое наполнение базы данными...");

        // 1. Создаем авторов (если их нет)
        const artistsData = [
            { name: "Claude Monet", bio: "Основатель французской импрессионистской живописи." },
            { name: "Vincent van Gogh", bio: "Нидерландский художник-постимпрессионист." },
            { name: "Sandro Botticelli", bio: "Итальянский живописец эпохи Возрождения." },
            { name: "Admin Tycoon", bio: "Системный автор для эксклюзивных полотен." }
        ];

        for (const a of artistsData) {
            await db.artist.findOrCreate({ where: { name: a.name }, defaults: a });
        }
        const artists = await db.artist.findAll();
        const getArtistId = (name) => artists.find(a => a.name === name).id;

        // 2. Создаем системного пользователя (владельца)
        const [adminUser] = await db.user.findOrCreate({
            where: { username: 'Admin' },
            defaults: { password: '111111', role: 'admin', balance: 10000000 }
        });
        const adminWithPwd = await db.user.scope('withPassword').findByPk(adminUser.id);
        if (adminWithPwd) {
            adminWithPwd.password = '111111';
            await adminWithPwd.save();
        }

        // 3. Данные из твоего текстового файла + дополнительные
        const picturesToSeed = [
            {
                title: "Water Lilies",
                artistId: getArtistId("Claude Monet"),
                userId: adminUser.id,
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/29/Detail_of_%22The_Water_Lilies_-_Clouds%22_by_Claude_Monet.jpg",
                price: 30000,
                yieldRate: 45,
                era: "Modern",
                style: "Импрессионизм",
                onSale: true,
                lastHarvest: new Date()
            },
            {
                title: "Марс и Венера",
                artistId: getArtistId("Admin Tycoon"),
                userId: adminUser.id,
                // Твоя проверенная Base64 ссылка
                imageUrl: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/4gxYSUNDX1BST0ZJTEU...", 
                price: 5000000,
                yieldRate: 250000,
                era: "Ренессанс",
                style: "Классика",
                onSale: true,
                lastHarvest: new Date()
            },
            {
                title: "Starry Night",
                artistId: getArtistId("Vincent van Gogh"),
                userId: adminUser.id,
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/1280px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
                price: 150000,
                yieldRate: 1200,
                era: "Modern",
                style: "Постимпрессионизм",
                onSale: true,
                lastHarvest: new Date()
            },
            {
                title: "Порп (Эксклюзив)",
                artistId: getArtistId("Admin Tycoon"),
                userId: adminUser.id,
                // Вторая Base64 из файла
                imageUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAdoAAAIyCAYAAABsGwvdAAAA...",
                price: 9999999,
                yieldRate: 362375,
                era: "Contemporary",
                style: "Digital Art",
                onSale: true,
                lastHarvest: new Date(),
                focusY: 50
            }
        ];

        // Очищаем старые картины перед заполнением (только если нужно полное обновление)
        // await db.picture.destroy({ where: {} });

        for (const pic of picturesToSeed) {
            await db.picture.findOrCreate({
                where: { title: pic.title },
                defaults: pic
            });
        }

        console.log("✅ База успешно наполнена картинами из файла!");
    } catch (error) {
        console.error("❌ Ошибка при наполнении базы:", error);
    }
}

module.exports = seedInitialData;