// app/routes/picture.routes.js 
/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID пользователя
 *           example: 1
 *         username:
 *           type: string
 *           description: Имя пользователя
 *           example: "vasya"
 *         role:
 *           type: string
 *           description: Роль пользователя
 *           enum: [user, admin]
 *           example: "user"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Дата создания пользователя
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Дата обновления пользователя
 *     
 *     Picture:
 *       type: object
 *       required:
 *         - title
 *         - imageUrl
 *       properties:
 *         id:
 *           type: integer
 *           description: ID картины
 *           example: 1
 *         title:
 *           type: string
 *           description: Название картины
 *           example: "Звездная ночь"
 *         artist:
 *           type: string
 *           description: Имя художника (текстовое поле, возможно, устаревшее)
 *           example: "Винсент Ван Гог"
 *         artistId:
 *           type: integer
 *           description: ID связанного художника
 *           example: 1
 *         userId:
 *           type: integer
 *           description: ID пользователя-владельца
 *           example: 1
 *         year:
 *           type: integer
 *           description: Год создания
 *           example: 1889
 *         description:
 *           type: string
 *           description: Описание картины
 *           example: "Знаменитая картина с ночным небом"
 *         imageUrl:
 *           type: string
 *           format: url
 *           description: URL изображения
 *           example: "https://example.com/starry_night.jpg"
 *         style:
 *           type: string
 *           description: Стиль картины
 *           example: "Постимпрессионизм"
 *         price:
 *           type: number
 *           format: float
 *           description: Цена картины
 *           example: 1000000.00
 *         size:
 *           type: string
 *           description: Размер картины
 *           example: "73.7 × 92.1 см"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Дата создания записи
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Дата обновления записи
 *         owner:
 *           $ref: '#/components/schemas/User'
 *           description: Пользователь-владелец картины
 *         User:
 *           $ref: '#/components/schemas/User'
 *           description: Связанный пользователь
 *       example:
 *         id: 1
 *         title: Звездная ночь
 *         artist: Винсент Ван Гог
 *         artistId: 1
 *         userId: 1
 *         year: 1889
 *         description: Знаменитая картина с ночным небом
 *         imageUrl: https://example.com/starry_night.jpg
 *         style: Постимпрессионизм
 *         price: 1000000.00
 *         size: 73.7 × 92.1 см
 *         createdAt: "2024-01-15T10:30:00Z"
 *         updatedAt: "2024-01-15T10:30:00Z"
 *         owner:
 *           id: 1
 *           username: vasya
 *           role: user
 *           createdAt: "2024-01-15T10:30:00Z"
 *           updatedAt: "2024-01-15T10:30:00Z"
 * 
 *     ExpensivePicture:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID картины
 *           example: 1
 *         title:
 *           type: string
 *           description: Название картины
 *           example: "Звездная ночь"
 *         price:
 *           type: number
 *           format: float
 *           description: Цена картины
 *           example: 1000000.00
 *         average_price:
 *           type: number
 *           format: float
 *           description: Средняя цена всех картин
 *           example: 50000.00
 *         price_difference:
 *           type: number
 *           format: float
 *           description: Разница между ценой картины и средней ценой
 *           example: 950000.00
 */

module.exports = app => {
    const pictures = require("../controllers/picture.controller.js");
    const { ensureAuthenticated, isOwnerOrAdmin } = require("../middleware/auth.middleware.js");
    const db = require("../models"); // ДОБАВИТЬ эту строку!

    var router = require("express").Router();

    // === ПРАВИЛЬНОЕ РАСПОЛОЖЕНИЕ: Raw SQL маршрут должен быть ПЕРВЫМ ===
    // ЛР 12: Маршрут для raw sql запроса (должен идти до /:id)
    
    /**
     * @swagger
     * /api/pictures/raw/expensive:
     *   get:
     *     summary: Получить список самых дорогих картин с использованием RAW SQL запроса
     *     description: |
     *       Этот маршрут использует RAW SQL запрос для получения картин,
     *       цена которых выше средней цены всех картин в базе данных.
     *       Это демонстрационный маршрут для лабораторной работы №12.
     *     tags: [Pictures]
     *     parameters:
     *       - in: query
     *         name: minPrice
     *         schema:
     *           type: number
     *           format: float
     *         description: Минимальная цена для фильтрации (опционально)
     *         example: 50000
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           minimum: 1
     *           maximum: 100
     *         default: 10
     *         description: Ограничение количества возвращаемых записей
     *     responses:
     *       200:
     *         description: Успешный ответ со списком дорогих картин
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/ExpensivePicture'
     *             example:
     *               - id: 1
     *                 title: "Звездная ночь"
     *                 price: 1000000.00
     *                 average_price: 50000.00
     *                 price_difference: 950000.00
     *               - id: 2
     *                 title: "Мона Лиза"
     *                 price: 850000.00
     *                 average_price: 50000.00
     *                 price_difference: 800000.00
     *       400:
     *         description: Некорректные параметры запроса
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 error:
     *                   type: string
     *                   example: "Некорректное значение параметра limit"
     *       500:
     *         description: Ошибка сервера при выполнении SQL запроса
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 error:
     *                   type: string
     *                   example: "Ошибка выполнения SQL запроса"
     */
    router.get("/raw/expensive", pictures.findAllByPriceRaw);

    // --- Маршруты ---

    /**
     * @swagger
     * /api/pictures:
     *   get:
     *     summary: Получить список всех картин с пагинацией
     *     tags: [Pictures]
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *         default: 0
     *         description: Номер страницы (начиная с 0)
     *       - in: query
     *         name: size
     *         schema:
     *           type: integer
     *         default: 10
     *         description: Количество элементов на странице
     *       - in: query
     *         name: title
     *         schema:
     *           type: string
     *         description: Фильтр по названию картины
     *     responses:
     *       200:
     *         description: Успешный ответ с данными и пагинацией
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 totalItems:
     *                   type: integer
     *                   example: 100
     *                 items:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Picture'
     *                 totalPages:
     *                   type: integer
     *                   example: 10
     *                 currentPage:
     *                   type: integer
     *                   example: 0
     *                 pageSize:
     *                   type: integer
     *                   example: 10
     *       500:
     *         description: Ошибка сервера
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 error:
     *                   type: string
     *                   example: "Ошибка при получении картин"
     */
    // Получить все картины (Публичный)
    router.get("/", pictures.findAll);

    /**
     * @swagger
     * /api/pictures:
     *   post:
     *     summary: Создать новую картину
     *     tags: [Pictures]
     *     security:
     *       - cookieAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - title
     *               - imageUrl
     *             properties:
     *               title:
     *                 type: string
     *                 example: "Новая картина"
     *               artist:
     *                 type: string
     *                 example: "Художник"
     *               artistId:
     *                 type: integer
     *                 example: 1
     *               year:
     *                 type: integer
     *                 example: 2024
     *               description:
     *                 type: string
     *                 example: "Описание картины"
     *               imageUrl:
     *                 type: string
     *                 example: "https://example.com/image.jpg"
     *               style:
     *                 type: string
     *                 example: "Современное искусство"
     *               price:
     *                 type: number
     *                 example: 5000.00
     *               size:
     *                 type: string
     *                 example: "50x60 см"
     *     responses:
     *       201:
     *         description: Картина успешно создана
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Picture'
     *       400:
     *         description: Ошибка валидации данных
     *       401:
     *         description: Пользователь не аутентифицирован
     *       500:
     *         description: Ошибка сервера
     */
    // Создать картину (Нужна аутентификация)
    router.post("/", ensureAuthenticated, pictures.create);

    /**
     * @swagger
     * /api/pictures/{id}:
     *   get:
     *     summary: Получить информацию о конкретной картине
     *     tags: [Pictures]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID картины
     *     responses:
     *       200:
     *         description: Успешный ответ с данными картины
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Picture'
     *       404:
     *         description: Картина не найдена
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 error:
     *                   type: string
     *                   example: "Картина с ID 1 не найдена"
     *       500:
     *         description: Ошибка сервера
     */
    // Получить одну картину (Публичный)
    router.get("/:id", pictures.findOne); // <-- Этот маршрут теперь идет после /raw/expensive

    /**
     * @swagger
     * /api/pictures/{id}:
     *   put:
     *     summary: Обновить информацию о картине
     *     tags: [Pictures]
     *     security:
     *       - cookieAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID картины
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               title:
     *                 type: string
     *                 example: "Обновленное название"
     *               artist:
     *                 type: string
     *                 example: "Обновленный художник"
     *               year:
     *                 type: integer
     *                 example: 2024
     *               description:
     *                 type: string
     *                 example: "Обновленное описание"
     *               imageUrl:
     *                 type: string
     *                 example: "https://example.com/new_image.jpg"
     *               style:
     *                 type: string
     *                 example: "Абстракционизм"
     *               price:
     *                 type: number
     *                 example: 7500.00
     *               size:
     *                 type: string
     *                 example: "60x80 см"
     *     responses:
     *       200:
     *         description: Картина успешно обновлена
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Picture'
     *       400:
     *         description: Ошибка валидации данных
     *       401:
     *         description: Пользователь не аутентифицирован
     *       403:
     *         description: Недостаточно прав для обновления
     *       404:
     *         description: Картина не найдена
     *       500:
     *         description: Ошибка сервера
     */
    // Обновить картину (Нужна аутентификация И проверка прав - владелец или админ)
    router.put("/:id", ensureAuthenticated, isOwnerOrAdmin(db.picture, 'Picture', 'userId'), pictures.update);

    /**
     * @swagger
     * /api/pictures/{id}:
     *   delete:
     *     summary: Удалить картину
     *     tags: [Pictures]
     *     security:
     *       - cookieAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID картины
     *     responses:
     *       200:
     *         description: Картина успешно удалена
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: "Картина успешно удалена"
     *       401:
     *         description: Пользователь не аутентифицирован
     *       403:
     *         description: Недостаточно прав для удаления
     *       404:
     *         description: Картина не найдена
     *       500:
     *         description: Ошибка сервера
     */
    // Удалить картину (Нужна аутентификация И проверка прав - владелец или админ)  
    router.delete("/:id", ensureAuthenticated, isOwnerOrAdmin(db.picture, 'Picture', 'userId'), pictures.delete);

    // Базовый URL
    app.use('/api/pictures', router);
};