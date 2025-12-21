// app/seeders/initialData.js
const db = require('../models');
const { Op } = require('sequelize');

async function seedInitialData() {
  try {
    console.log("🌱 Заполнение базы начальными данными...");

    // ====================================================================
    // 1. Создание пользователей
    // ====================================================================
    console.log("👥 Создаем пользователей...");
    
    // Массив пользователей с ОТКРЫТЫМИ паролями
    // Модель User сама захеширует их через хук beforeCreate
    const usersToCreate = [
      {
        username: 'Admin',
        password: '123456', // <-- Оставляем как есть
        role: 'admin',
        email: 'admin@artgallery.com'
      },
      {
        username: 'User1',
        password: '111111',
        role: 'user',
        email: 'vasya.petrov@example.com'
      },
      {
        username: 'User2',
        password: '222222',
        role: 'user',
        email: 'petya.ivanov@example.com'
      },
      {
        username: 'User3',
        password: '333333',
        role: 'user',
        email: 'masha.sidorova@example.com'
      },
      {
        username: 'Admin2',
        password: '222222',
        role: 'admin',
        email: 'sasha.admin@artgallery.com'
      },
      {
        username: 'User5',
        password: '555555',
        role: 'user',
        email: 'art.lover@example.com'
      }
    ];
    
    const createdUsers = [];

    for (const userData of usersToCreate) {
      // Ищем, есть ли такой пользователь
      const existingUser = await db.user.findOne({ where: { username: userData.username } });
      
      if (!existingUser) {
        try {
          // ВАЖНО: Передаем пароль в открытом виде!
          // Хук beforeCreate в user.model.js сам сделает хеш.
          const newUser = await db.user.create({
            username: userData.username,
            password: userData.password, 
            role: userData.role,
            email: userData.email
          });
          
          createdUsers.push(newUser);
          console.log(`✅ Пользователь '${userData.username}' создан (пароль обработан моделью).`);
          
        } catch (createError) {
          console.error(`❌ Ошибка создания '${userData.username}':`, createError.message);
        }
      } else {
        // Если пользователь есть, проверяем email
        if (!existingUser.email && userData.email) {
          await existingUser.update({ email: userData.email });
          console.log(`📧 Добавлен email для пользователя '${userData.username}'`);
        }
        
        console.log(`✅ Пользователь '${userData.username}' уже существует.`);
        createdUsers.push(existingUser);
      }
    }
    
    // Получаем всех пользователей для привязки картин
    const allUsers = createdUsers.length > 0 ? createdUsers : await db.user.findAll();
    
    if (allUsers.length === 0) {
      console.error("❌ Не удалось создать или найти пользователей!");
      return;
    }

    // ====================================================================
    // 2. Проверяем, есть ли уже картины
    // ====================================================================
    const existingPictures = await db.picture.count();
    if (existingPictures > 0) {
      console.log("✅ Картины уже существуют, пропускаем их создание.");
      return;
    }
    
    // ====================================================================
    // 3. Создание художников
    // ====================================================================
    console.log("👨‍🎨 Создаем художников...");
    const artists = await db.artist.bulkCreate([
      {
        name: "Винсент Ван Гог",
        bio: "Нидерландский художник-постимпрессионист",
        birthDate: new Date(1853, 2, 30),
        deathDate: new Date(1890, 6, 29),
        nationality: "Голландец"
      },
      {
        name: "Леонардо да Винчи",
        bio: "Итальянский художник, ученый, изобретатель",
        birthDate: new Date(1452, 3, 15),
        deathDate: new Date(1519, 4, 2),
        nationality: "Итальянец"
      },
      {
        name: "Пабло Пикассо",
        bio: "Испанский художник, скульптор, график, керамист и дизайнер",
        birthDate: new Date(1881, 9, 25),
        deathDate: new Date(1973, 3, 8),
        nationality: "Испанец"
      },
      {
        name: "Иван Шишкин",
        bio: "Русский художник-пейзажист, живописец, рисовальщик и гравёр-аквафортист",
        birthDate: new Date(1832, 0, 13),
        deathDate: new Date(1898, 2, 8),
        nationality: "Русский"
      },
      {
        name: "Клод Моне",
        bio: "Французский живописец, один из основателей импрессионизма",
        birthDate: new Date(1840, 10, 14),
        deathDate: new Date(1926, 11, 5),
        nationality: "Француз"
      },
      {
        name: "Анри Матисс",
        bio: "Французский художник и скульптор, лидер фовизма",
        birthDate: new Date(1869, 11, 31),
        deathDate: new Date(1954, 10, 3),
        nationality: "Француз"
      }
    ], { returning: true });
    
    // ====================================================================
    // 4. Создание картин (Pictures)
    // ====================================================================
    console.log("🖼️  Создаем начальные данные картин...");

    const getRandomUserId = () => {
      const randomIndex = Math.floor(Math.random() * allUsers.length);
      return allUsers[randomIndex].id;
    };

    const pictureData = [
      {
        title: "Звездная ночь",
        artist: "Винсент Ван Гог",
        artistId: artists.find(a => a.name === "Винсент Ван Гог").id,
        userId: getRandomUserId(),
        year: 1889,
        description: "Вид из восточного окна его убежища в Сен-Реми-де-Прованс.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg/800px-Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg",
        style: "Постимпрессионизм",
        price: 1000000.00,
        size: "73.7 × 92.1 см"
      },
      {
        title: "Мона Лиза",
        artist: "Леонардо да Винчи",
        artistId: artists.find(a => a.name === "Леонардо да Винчи").id,
        userId: getRandomUserId(),
        year: 1503,
        description: "Портрет Лизы дель Джокондо. Самый известный портрет в мире.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg/800px-Mona_Lisa%2C_by_Leonardo_da_Vinci%2C_from_C2RMF_retouched.jpg",
        style: "Ренессанс",
        price: 8600000.00,
        size: "77 × 53 см"
      },
      {
        title: "Авиньонские девицы",
        artist: "Пабло Пикассо",
        artistId: artists.find(a => a.name === "Пабло Пикассо").id,
        userId: getRandomUserId(),
        year: 1907,
        description: "Ключевая работа в развитии кубизма.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/4/4c/Les_Demoiselles_d%27Avignon.jpg/800px-Les_Demoiselles_d%27Avignon.jpg",
        style: "Кубизм",
        price: 3500000.00,
        size: "243.9 × 233.7 см"
      },
      {
        title: "Утро в сосновом лесу",
        artist: "Иван Шишкин",
        artistId: artists.find(a => a.name === "Иван Шишкин").id,
        userId: getRandomUserId(),
        year: 1889,
        description: "Знаменитая картина русского художника.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Shishkin_Morning_in_the_Pine_Forest.jpg/800px-Shishkin_Morning_in_the_Pine_Forest.jpg",
        style: "Реализм",
        price: 1200000.00,
        size: "139 × 213 см"
      },
      {
        title: "Водяные лилии",
        artist: "Клод Моне",
        artistId: artists.find(a => a.name === "Клод Моне").id,
        userId: getRandomUserId(),
        year: 1916,
        description: "Часть знаменитой серии картин, изображающих сад художника в Живерни.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg/800px-Claude_Monet_-_Water_Lilies_-_Google_Art_Project.jpg",
        style: "Импрессионизм",
        price: 2800000.00,
        size: "200 × 200 см"
      },
      {
        title: "Подсолнухи",
        artist: "Винсент Ван Гог",
        artistId: artists.find(a => a.name === "Винсент Ван Гог").id,
        userId: getRandomUserId(),
        year: 1888,
        description: "Одна из самых известных серий картин Ван Гога.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg/800px-Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg",
        style: "Постимпрессионизм",
        price: 950000.00,
        size: "92 × 73 см"
      },
      {
        title: "Герника",
        artist: "Пабло Пикассо",
        artistId: artists.find(a => a.name === "Пабло Пикассо").id,
        userId: getRandomUserId(),
        year: 1937,
        description: "Антивоенная картина, изображающая бомбардировку Герники.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/7/74/PicassoGuernica.jpg/800px-PicassoGuernica.jpg",
        style: "Кубизм",
        price: 4200000.00,
        size: "349 × 776 см"
      },
      {
        title: "Танец",
        artist: "Анри Матисс",
        artistId: artists.find(a => a.name === "Анри Матисс").id,
        userId: getRandomUserId(),
        year: 1910,
        description: "Известная картина, изображающая пять танцующих фигур.",
        imageUrl: "https://upload.wikimedia.org/wikipedia/en/thumb/8/8c/Matissedance.jpg/800px-Matissedance.jpg",
        style: "Фовизм",
        price: 1800000.00,
        size: "260 × 391 см"
      }
    ];

    await db.picture.bulkCreate(pictureData);
    
    // Выводим финальную статистику
    const userCount = await db.user.count();
    const pictureCount = await db.picture.count();
    const artistCount = await db.artist.count();
    
    console.log("\n📊 Статистика созданных данных:");
    console.log(`👥 Пользователей: ${userCount}`);
    console.log(`🎨 Художников: ${artistCount}`);
    console.log(`🖼️  Картин: ${pictureCount}`);
    console.log("✅ Начальные данные успешно заполнены.");

  } catch (error) {
    console.error("❌ Ошибка при заполнении начальных данных:", error.message);
    console.error("Stack trace:", error.stack);
  }
}

module.exports = seedInitialData;