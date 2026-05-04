// app/controllers/picture.controller.js
const db = require("../models");
const Picture = db.picture;
const Op = db.Sequelize.Op;
const Artist = db.artist; 
const User = db.user;

// Карта соответствия стилей и типичных годов (ТОЛЬКО ДЛЯ АВТО-ЗАПОЛНЕНИЯ)
const STYLE_DEFAULT_YEARS = {
  // Античность
  'Античность': -500,
  'Древний Рим': 100,
  'Древняя Греция': -400,
  
  // Средневековье
  'Средневековье': 1200,
  'Романский стиль': 1100,
  'Готика': 1300,
  
  // Возрождение
  'Ренессанс': 1500,
  'Возрождение': 1500,
  'Итальянский Ренессанс': 1500,
  'Северное Возрождение': 1550,
  
  // 17-18 века
  'Барокко': 1630,
  'Классицизм': 1750,
  'Рококо': 1740,
  
  // 19 век
  'Романтизм': 1820,
  'Реализм': 1850,
  'Импрессионизм': 1874,
  'Постимпрессионизм': 1886,
  'Модерн': 1895,
  'Ар-нуво': 1895,
  
  // 20 век
  'Кубизм': 1907,
  'Экспрессионизм': 1910,
  'Сюрреализм': 1924,
  'Абстракционизм': 1940,
  'Поп-арт': 1960,
  'Минимализм': 1965,
  'Концептуализм': 1970,
  
  // Современность
  'Современное искусство': 2000,
  'Современность': 2010,
  
  // По умолчанию
  'Классика': 1800
};

const getPagination = (page, size) => {
    const limit = size ? +size : 10;
    const offset = page ? page * limit : 0;
    return { limit, offset };
};

// Функция для определения года по стилю (ТОЛЬКО ЕСЛИ НЕ УКАЗАН)
function getDefaultYearForStyle(style) {
    if (STYLE_DEFAULT_YEARS[style]) {
        return STYLE_DEFAULT_YEARS[style];
    }
    
    for (const [key, value] of Object.entries(STYLE_DEFAULT_YEARS)) {
        if (style.toLowerCase().includes(key.toLowerCase())) {
            return value;
        }
    }
    
    return null;
}

// ===================================================================
// 1. CREATE (Создание новой картины) - ИСПРАВЛЕНО: уважаем выбор пользователя
// ===================================================================
exports.create = async (req, res) => {
    try {
        const { 
            title, 
            artist, 
            year, 
            imageUrl, 
            price, 
            style,
            era,              // Эпоха от пользователя
            sizeCategory,     
            focusY,           
            yieldRate,    
            size, 
            description 
        } = req.body;
        
        const currentUserId = req.session.userId; 

        if (!currentUserId) return res.status(401).json({ error: "Нужна авторизация" });

        // Поиск или создание художника
        let artistRecord = null;
        if (artist && artist.trim() !== '') {
            artistRecord = await Artist.findOne({ where: { name: artist } });
            if (!artistRecord) {
                artistRecord = await Artist.create({ name: artist, bio: "Авторская работа" });
            }
        } else {
            artistRecord = await Artist.findOne({ where: { name: "Неизвестный художник" } });
            if (!artistRecord) {
                artistRecord = await Artist.create({ name: "Неизвестный художник", bio: "Автор неизвестен" });
            }
        }

        // Определяем стиль (используем переданный или era)
        const finalStyle = style || era || "Современность";
        
        // ИСПРАВЛЕНО: УВАЖАЕМ ВЫБОР ПОЛЬЗОВАТЕЛЯ!
        // 1. Если пользователь указал год - используем его
        // 2. Если нет - вычисляем по стилю
        // 3. Если ничего не подошло - текущий год
        let finalYear;
        const currentYear = new Date().getFullYear();
        
        if (year && year !== undefined && year !== null && year !== '') {
            // Пользователь указал свой год - используем его без изменений
            finalYear = parseInt(year);
            console.log(`📅 Используем указанный пользователем год: ${finalYear}`);
        } else {
            // Год не указан - вычисляем по стилю
            const defaultYear = getDefaultYearForStyle(finalStyle);
            if (defaultYear !== null) {
                finalYear = defaultYear;
                console.log(`📅 Год не указан, установлен по стилю: ${finalYear}`);
            } else {
                finalYear = currentYear;
                console.log(`📅 Год не указан, установлен текущий: ${finalYear}`);
            }
        }
        
        // ИСПРАВЛЕНО: УВАЖАЕМ ВЫБРАННУЮ ЭПОХУ
        // Если пользователь указал эпоху - используем её
        // Если нет - определяем по году или стилю
        let finalEra = era;
        
        if (!finalEra) {
            // Эпоха не указана - определяем по году
            if (finalYear < 500) {
                finalEra = 'Античность';
            } else if (finalYear < 1400) {
                finalEra = 'Средневековье';
            } else if (finalYear < 1600) {
                finalEra = 'Ренессанс';
            } else if (finalYear < 1800) {
                finalEra = 'Барокко';
            } else if (finalYear < 1900) {
                finalEra = 'Классицизм';
            } else if (finalYear < 2000) {
                finalEra = 'Модерн';
            } else {
                finalEra = 'Современность';
            }
            console.log(`📅 Эпоха не указана, определена по году: ${finalEra}`);
        } else {
            console.log(`📅 Используем указанную пользователем эпоху: ${finalEra}`);
        }

        console.log(`📅 ИТОГОВЫЕ ДАННЫЕ: год=${finalYear}, эпоха=${finalEra}, стиль=${finalStyle}`);

        // Создание записи
        const picture = await Picture.create({
            title,
            artistId: artistRecord.id,
            userId: currentUserId,
            year: finalYear,
            imageUrl,
            price: price || 0,
            style: finalStyle,
            era: finalEra,
            sizeCategory: sizeCategory || size || "Стандарт",
            focusY: focusY !== undefined ? focusY : 50,
            yieldRate: yieldRate || 0,
            size: sizeCategory || size || "Стандарт",
            description: description || "",
            onSale: false,
            lastHarvest: new Date()
        });

        // Возвращаем созданную картину
        const createdPicture = await Picture.findByPk(picture.id, {
            include: [
                { model: Artist, as: 'artist', attributes: ['name'] },
                { model: User, as: 'owner', attributes: ['username'] }
            ]
        });

        const pic = createdPicture.get({ plain: true });
        res.status(201).json({
            id: pic.id,
            title: pic.title,
            imageUrl: pic.imageUrl,
            price: pic.price,
            year: pic.year,
            style: pic.style,
            era: pic.era,
            sizeCategory: pic.sizeCategory,
            focusY: pic.focusY,
            artist: pic.artist ? pic.artist.name : "Неизвестен",
            owner: pic.owner ? pic.owner.username : "Система",
            yieldRate: pic.yieldRate || 0,
            onSale: pic.onSale,
            userId: pic.userId,
            description: pic.description,
            lastHarvest: pic.lastHarvest
        });
    } catch (err) {
        console.error("Ошибка при создании:", err);
        res.status(500).json({ error: err.message });
    }
};

// ===================================================================
// 2. RETRIEVE ALL (Получение списка всех картин)
// ===================================================================
exports.findAll = (req, res) => {
    const { page, size, title, era, sizeCategory } = req.query;
    const { limit, offset } = getPagination(page, size);
    
    let condition = {};
    
    if (title) {
        condition.title = { [Op.iLike]: `%${title}%` };
    }
    
    if (era) {
        condition.era = era;
    }
    
    if (sizeCategory) {
        condition.sizeCategory = sizeCategory;
    }

    Picture.findAndCountAll({ 
        where: condition, 
        limit, 
        offset,
        include: [
            { model: Artist, as: 'artist', attributes: ['name'] },
            { model: User, as: 'owner', attributes: ['username'] }
        ],
        order: [['createdAt', 'DESC']]
    })
    .then(data => {
        const customRows = data.rows.map(picture => {
            const pic = picture.get({ plain: true });
            return {
                id: pic.id,
                title: pic.title,
                imageUrl: pic.imageUrl,
                price: pic.price,
                year: pic.year,
                style: pic.style || "Классика",
                era: pic.era || "Ренессанс",
                sizeCategory: pic.sizeCategory || pic.size || "Стандарт",
                focusY: pic.focusY || 50,
                artist: pic.artist ? pic.artist.name : "Неизвестен",
                owner: pic.owner ? pic.owner.username : "Система",
                yieldRate: pic.yieldRate || 0,
                onSale: pic.onSale,
                userId: pic.userId,
                lastHarvest: pic.lastHarvest,
                description: pic.description
            };
        });

        res.send({
            totalItems: data.count,
            items: customRows,
            totalPages: Math.ceil(data.count / limit),
            currentPage: page ? +page : 0
        });
    })
    .catch(err => {
        console.error("Ошибка в findAll:", err);
        res.status(500).send({ message: err.message });
    });
};

// ===================================================================
// 3. RETRIEVE ONE (Получение одной картины)
// ===================================================================
exports.findOne = async (req, res) => {
    try {
        const picture = await Picture.findByPk(req.params.id, {
            include: [
                { model: Artist, as: 'artist', attributes: ['name'] },
                { model: User, as: 'owner', attributes: ['username'] }
            ]
        });
        
        if (!picture) return res.status(404).json({ error: "Не найдена" });
        
        const pic = picture.get({ plain: true });
        const responseData = {
            id: pic.id,
            title: pic.title,
            imageUrl: pic.imageUrl,
            price: pic.price,
            year: pic.year,
            style: pic.style || "Классика",
            era: pic.era || "Ренессанс",
            sizeCategory: pic.sizeCategory || pic.size || "Стандарт",
            focusY: pic.focusY || 50,
            artist: pic.artist ? pic.artist.name : "Неизвестен",
            owner: pic.owner ? pic.owner.username : "Система",
            yieldRate: pic.yieldRate || 0,
            onSale: pic.onSale,
            userId: pic.userId,
            description: pic.description,
            size: pic.size,
            lastHarvest: pic.lastHarvest,
            createdAt: pic.createdAt,
            updatedAt: pic.updatedAt
        };
        
        res.json(responseData);
    } catch (err) { 
        console.error("Ошибка в findOne:", err);
        res.status(500).json({ error: err.message }); 
    }
};

// ===================================================================
// 4. UPDATE (Обновление картины)
// ===================================================================
exports.update = async (req, res) => {
    try {
        // Обработка artist если он передан
        if (req.body.artist) {
            const artistRecord = await Artist.findOne({ where: { name: req.body.artist } });
            if (artistRecord) {
                req.body.artistId = artistRecord.id;
            } else {
                const newArtist = await Artist.create({ name: req.body.artist, bio: "Авторская работа" });
                req.body.artistId = newArtist.id;
            }
            delete req.body.artist;
        }
        
        // Синхронизация size и sizeCategory для обратной совместимости
        if (req.body.sizeCategory && !req.body.size) {
            req.body.size = req.body.sizeCategory;
        }
        
        const [updated] = await Picture.update(req.body, { where: { id: req.params.id } });
        
        if (updated) {
            const updatedPicture = await Picture.findByPk(req.params.id, {
                include: [
                    { model: Artist, as: 'artist', attributes: ['name'] },
                    { model: User, as: 'owner', attributes: ['username'] }
                ]
            });
            
            const pic = updatedPicture.get({ plain: true });
            res.json({ 
                message: "Обновлено", 
                picture: {
                    id: pic.id,
                    title: pic.title,
                    imageUrl: pic.imageUrl,
                    price: pic.price,
                    year: pic.year,
                    style: pic.style,
                    era: pic.era,
                    sizeCategory: pic.sizeCategory,
                    focusY: pic.focusY,
                    artist: pic.artist ? pic.artist.name : "Неизвестен",
                    owner: pic.owner ? pic.owner.username : "Система",
                    yieldRate: pic.yieldRate || 0,
                    onSale: pic.onSale,
                    userId: pic.userId,
                    lastHarvest: pic.lastHarvest
                }
            });
        } else {
            res.status(404).json({ message: "Не найдено" });
        }
    } catch (err) { 
        console.error("Ошибка в update:", err);
        res.status(500).json({ error: err.message }); 
    }
};

// ===================================================================
// 5. DELETE (Удаление картины)
// ===================================================================
exports.delete = async (req, res) => {
    try {
        const num = await Picture.destroy({ where: { id: req.params.id } });
        
        if (num === 1) {
            res.json({ message: "Удалено" });
        } else {
            res.status(404).json({ message: "Не найдено" });
        }
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};

// ===================================================================
// 6. RAW SQL (Поиск по цене)
// ===================================================================
exports.findAllByPriceRaw = async (req, res) => {
    try {
        const minPrice = req.query.minPrice || 0;
        const results = await db.sequelize.query(
            `SELECT p.*, a.name as artist_name, u.username as owner_name 
             FROM pictures p
             LEFT JOIN artists a ON p.artistId = a.id
             LEFT JOIN users u ON p.userId = u.id
             WHERE p.price >= :minPrice
             ORDER BY p.createdAt DESC`,
            { 
                replacements: { minPrice: minPrice }, 
                type: db.Sequelize.QueryTypes.SELECT 
            }
        );
        
        const formattedResults = results.map(row => ({
            id: row.id,
            title: row.title,
            imageUrl: row.imageUrl,
            price: row.price,
            year: row.year,
            style: row.style || "Классика",
            era: row.era || "Ренессанс",
            sizeCategory: row.sizeCategory || row.size || "Стандарт",
            focusY: row.focusY || 50,
            artist: row.artist_name || "Неизвестен",
            owner: row.owner_name || "Система",
            yieldRate: row.yieldRate || 0,
            onSale: row.onSale,
            userId: row.userId,
            lastHarvest: row.lastHarvest
        }));
        
        res.json(formattedResults);
    } catch (err) { 
        res.status(500).json({ error: err.message }); 
    }
};

// ===================================================================
// 7. GET ARTISTS (Получение списка художников)
// ===================================================================
exports.getArtists = async (req, res) => {
    try {
        const artists = await Artist.findAll({
            attributes: ['id', 'name'],
            order: [['name', 'ASC']]
        });
        res.json(artists);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===================================================================
// 8. GET UNIQUE ERAS (Получение уникальных эпох)
// ===================================================================
exports.getEras = async (req, res) => {
    try {
        const eras = await Picture.findAll({
            attributes: [[db.Sequelize.fn('DISTINCT', db.Sequelize.col('era')), 'era']],
            where: {
                era: {
                    [Op.ne]: null
                }
            },
            order: [['era', 'ASC']]
        });
        
        const eraList = eras.map(e => e.era).filter(e => e);
        res.json(eraList);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===================================================================
// 9. GET UNIQUE SIZE CATEGORIES (Получение уникальных категорий размера)
// ===================================================================
exports.getSizeCategories = async (req, res) => {
    try {
        const sizes = await Picture.findAll({
            attributes: [[db.Sequelize.fn('DISTINCT', db.Sequelize.col('sizeCategory')), 'sizeCategory']],
            where: {
                sizeCategory: {
                    [Op.ne]: null
                }
            },
            order: [['sizeCategory', 'ASC']]
        });
        
        const sizeList = sizes.map(s => s.sizeCategory).filter(s => s);
        res.json(sizeList);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};