// app/controllers/picture.controller.js
const db = require("../models");
const Picture = db.picture;
const Op = db.Sequelize.Op;
const Artist = db.artist; // Добавляем модель Artist для создания/поиска
const User = db.user;     // Добавляем модель User

// Вспомогательная функция для пагинации
const getPagination = (page, size) => {
    const limit = size ? +size : 10;
    // Используем page * limit, так как на фронтенде (index.html) страница начинается с 0
    const offset = page ? page * limit : 0;
    return { limit, offset };
};

// ===================================================================
// 1. CREATE (Создание новой картины)
// ===================================================================
exports.create = async (req, res) => {
    // Получаем данные из тела запроса
    const { 
        title, 
        artist, // Имя художника, которое нужно преобразовать в artistId
        year, 
        imageUrl, 
        price, 
        style, 
        size, 
        description 
    } = req.body;
    
    // Получаем ID пользователя из сессии (маршрут защищен ensureAuthenticated)
    const currentUserId = req.session.userId; 

    // Базовая валидация
    if (!currentUserId) {
        return res.status(401).json({ error: "Требуется аутентификация для создания картины." });
    }
    if (!title || !artist || !imageUrl || price === undefined) {
        return res.status(400).json({ 
            error: "Некорректные данные",
            message: "Поля 'Название', 'Художник', 'URL Изображения' и 'Цена' обязательны." 
        });
    }

    try {
        // 1. Найти или создать художника по имени
        const [artistRecord, created] = await Artist.findOrCreate({
            where: { name: artist },
            defaults: { name: artist, bio: `Художник ${artist}` }
        });
        
        // 2. Создаем картину
        const newPicture = await Picture.create({
            title,
            artist: artistRecord.name, 
            artistId: artistRecord.id, // <-- Использование ID художника
            userId: currentUserId,     // <-- Использование ID владельца из сессии
            year,
            imageUrl,
            price,
            style,
            size,
            description
        });

        res.status(201).json(newPicture);
    } catch (err) {
        console.error("❌ Ошибка при создании картины:", err);
        // Возвращаем более понятную ошибку
        res.status(500).json({ 
            error: "Не удалось создать картину",
            details: err.message || String(err)
        });
    }
};

// ===================================================================
// 2. RETRIEVE ALL (Получение списка всех картин с пагинацией) - ОК
// ===================================================================
exports.findAll = async (req, res) => {
    // 1. Получаем параметры пагинации из запроса
    const { page, size, title } = req.query; 

    // 2. Рассчитываем limit (размер страницы) и offset (смещение)
    const { limit, offset } = getPagination(page, size);

    // 3. Создаем условие поиска
    var condition = title ? { title: { [Op.like]: `%${title}%` } } : null;

    try {
        // 4. Используем findAndCountAll для получения данных и общего количества
        const data = await Picture.findAndCountAll({
            where: condition,
            limit,
            offset,
            include: [
                { model: Artist },
                { model: User, as: 'owner', attributes: ['id', 'username'] } // Имя 'owner' из-за `as: 'owner'` в models/picture.model.js
            ],
            order: [['id', 'ASC']]
        });
        
        // 5. Возвращаем данные в ожидаемом формате
        res.json({
            totalItems: data.count,
            totalPages: Math.ceil(data.count / limit),
            currentPage: page ? +page : 0,
            items: data.rows,
            pageSize: limit
        });
    } catch (err) {
        console.error("❌ Ошибка при получении списка картин:", err);
        res.status(500).json({
            error: "Внутренняя ошибка сервера",
            message: err.message || "Не удалось получить список картин."
        });
    }
};

// ===================================================================
// 3. RETRIEVE ONE (Получение информации о картине по ID) - ОК
// ===================================================================
exports.findOne = async (req, res) => {
    try {
        const picture = await Picture.findByPk(req.params.id, {
            include: [
                { model: Artist },
                { model: User, as: 'owner', attributes: ['id', 'username'] }
            ]
        });

        if (!picture) {
            return res.status(404).json({ error: "Картина не найдена" });
        }

        res.json(picture);
    } catch (err) {
        console.error("❌ Ошибка при получении картины по ID:", err);
        res.status(500).json({ error: "Внутренняя ошибка сервера" });
    }
};


// ===================================================================
// 4. UPDATE (Обновление картины)
// ===================================================================
exports.update = async (req, res) => {
    const id = req.params.id;
    const updateData = req.body;
    
    // Если пользователь пытается изменить художника, нужно обновить artistId
    if (updateData.artist) {
        try {
            // Найти или создать художника по новому имени
            const [artistRecord, created] = await Artist.findOrCreate({
                where: { name: updateData.artist },
                defaults: { name: updateData.artist, bio: `Художник ${updateData.artist}` }
            });
            // Обновить данные для Sequelize
            updateData.artistId = artistRecord.id;
        } catch (err) {
            console.error("❌ Ошибка при поиске/создании художника для обновления:", err);
            return res.status(500).json({ error: "Не удалось обработать данные художника." });
        }
    }

    try {
        // Обновляем картину
        const num = await Picture.update(updateData, {
            where: { id: id }
        });

        if (num[0] === 1) {
            res.json({
                message: "Картина успешно обновлена."
            });
        } else {
            // Если num[0] == 0, значит, картина не найдена или данные не изменились
            res.status(404).json({
                message: `Невозможно обновить картину с id=${id}. Возможно, она не найдена.`
            });
        }
    } catch (err) {
        console.error("❌ Ошибка при обновлении картины:", err);
        res.status(500).json({
            error: "Ошибка при обновлении картины с id=" + id,
            details: err.message || String(err)
        });
    }
};

// ===================================================================
// 5. DELETE (Удаление картины)
// ===================================================================
exports.delete = async (req, res) => {
    const id = req.params.id;

    try {
        const num = await Picture.destroy({
            where: { id: id }
        });

        if (num === 1) {
            res.json({
                message: "Картина успешно удалена."
            });
        } else {
            res.status(404).json({
                message: `Невозможно удалить картину с id=${id}. Картина не найдена.`
            });
        }
    } catch (err) {
        console.error("❌ Ошибка при удалении картины:", err);
        res.status(500).json({
            error: "Внутренняя ошибка сервера при удалении"
        });
    }
};

// ===================================================================
// 6. RAW SQL (Нестандартный запрос) - ОК
// ===================================================================
// Найти все картины, цена которых выше заданной
exports.findAllByPriceRaw = async (req, res) => {
    const minPrice = req.query.minPrice || 0; // Получаем параметр из URL

    try {
        // Выполняем чистый SQL запрос
        const [results, metadata] = await db.sequelize.query(
            `SELECT * FROM pictures WHERE price >= :minPrice`,
            {
                replacements: { minPrice: minPrice },
                type: db.Sequelize.QueryTypes.SELECT
            }
        );
        
        res.json(results);
    } catch (err) {
        console.error("❌ Ошибка при выполнении RAW SQL запроса:", err);
        res.status(500).json({ 
            error: "Внутренняя ошибка сервера при выполнении RAW SQL запроса",
            message: err.message 
        });
    }
};