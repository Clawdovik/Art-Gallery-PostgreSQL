// app/routes/auth.routes.js
module.exports = app => {
  const auth = require("../controllers/auth.controller.js");
  var router = require("express").Router();

  /**
   * @swagger
   * components:
   *   schemas:
   *     UserRegistration:
   *       type: object
   *       required:
   *         - username
   *         - password
   *       properties:
   *         username:
   *           type: string
   *           description: Имя пользователя
   *           example: "vasya"
   *         password:
   *           type: string
   *           description: Пароль пользователя
   *           example: "password123"
   *         role:
   *           type: string
   *           enum: [user, admin]
   *           description: Роль пользователя
   *           example: "user"
   * 
   *     UserLogin:
   *       type: object
   *       required:
   *         - username
   *         - password
   *       properties:
   *         username:
   *           type: string
   *           example: "vasya"
   *         password:
   *           type: string
   *           example: "password123"
   * 
   *     SessionInfo:
   *       type: object
   *       properties:
   *         isAuthenticated:
   *           type: boolean
   *           example: true
   *         userId:
   *           type: integer
   *           example: 1
   *         username:
   *           type: string
   *           example: "vasya"
   *         role:
   *           type: string
   *           example: "user"
   * 
   *     SuccessMessage:
   *       type: object
   *       properties:
   *         message:
   *           type: string
   *           example: "Вход выполнен успешно"
   */

  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Регистрация нового пользователя
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UserRegistration'
   *     responses:
   *       201:
   *         description: Пользователь успешно зарегистрирован
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: integer
   *                   example: 1
   *                 username:
   *                   type: string
   *                   example: "vasya"
   *                 role:
   *                   type: string
   *                   example: "user"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *       400:
   *         description: Ошибка валидации данных
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Необходимо указать имя пользователя и пароль"
   *       409:
   *         description: Пользователь с таким именем уже существует
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Пользователь с таким именем уже существует"
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.post("/register", auth.register);

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: Вход в систему
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UserLogin'
   *     responses:
   *       200:
   *         description: Успешный вход в систему
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Вход выполнен успешно"
   *                 user:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: integer
   *                       example: 1
   *                     username:
   *                       type: string
   *                       example: "vasya"
   *                     role:
   *                       type: string
   *                       example: "user"
   *       400:
   *         description: Не указаны обязательные поля
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Необходимо указать имя пользователя и пароль"
   *       401:
   *         description: Неверные учетные данные
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Неверное имя пользователя или пароль"
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.post("/login", auth.login);

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     summary: Выход из системы
   *     tags: [Authentication]
   *     responses:
   *       200:
   *         description: Успешный выход из системы
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/SuccessMessage'
   *       401:
   *         description: Пользователь не аутентифицирован
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Пользователь не аутентифицирован"
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.post("/logout", auth.logout);

  /**
   * @swagger
   * /api/auth/session:
   *   get:
   *     summary: Получить информацию о текущей сессии
   *     tags: [Authentication]
   *     responses:
   *       200:
   *         description: Информация о текущей сессии пользователя
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/SessionInfo'
   *       401:
   *         description: Пользователь не аутентифицирован
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 isAuthenticated:
   *                   type: boolean
   *                   example: false
   *                 error:
   *                   type: string
   *                   example: "Пользователь не аутентифицирован"
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.get("/session", auth.getSession);

  app.use('/api/auth', router);
};