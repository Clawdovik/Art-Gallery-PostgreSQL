// app/routes/admin.routes.js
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
 *         email:
 *           type: string
 *           description: Email пользователя
 *           example: "vasya@example.com"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Дата создания пользователя
 *           example: "2024-01-15T10:30:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Дата обновления пользователя
 *           example: "2024-01-15T10:30:00Z"
 *     
 *     PaginatedUsers:
 *       type: object
 *       properties:
 *         totalItems:
 *           type: integer
 *           description: Общее количество пользователей
 *           example: 100
 *         items:
 *           type: array
 *           description: Список пользователей на текущей странице
 *           items:
 *             $ref: '#/components/schemas/User'
 *         totalPages:
 *           type: integer
 *           description: Общее количество страниц
 *           example: 10
 *         currentPage:
 *           type: integer
 *           description: Текущая страница
 *           example: 1
 *         pageSize:
 *           type: integer
 *           description: Количество элементов на странице
 *           example: 10
 * 
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: connect.sid
 *       description: Сессионная cookie для аутентификации
 */

module.exports = app => {
  const admin = require("../controllers/admin.controller.js");
  // Подключаем middleware для проверки роли админа
  const { ensureAdmin } = require("../middleware/auth.middleware.js");
  
  var router = require("express").Router();

  /**
   * @swagger
   * /api/admin/users:
   *   get:
   *     summary: Получить список всех пользователей (только для администраторов)
   *     description: |
   *       Этот маршрут доступен только пользователям с ролью "admin".
   *       Возвращает список всех зарегистрированных пользователей в системе.
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           minimum: 1
   *         default: 1
   *         description: Номер страницы для пагинации
   *       - in: query
   *         name: size
   *         schema:
   *           type: integer
   *           minimum: 1
   *           maximum: 100
   *         default: 10
   *         description: Количество пользователей на странице
   *       - in: query
   *         name: username
   *         schema:
   *           type: string
   *         description: Фильтр по имени пользователя
   *       - in: query
   *         name: role
   *         schema:
   *           type: string
 *           enum: [user, admin]
 *         description: Фильтр по роли пользователя
 *     responses:
 *       200:
 *         description: Список пользователей успешно получен
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedUsers'
 *             example:
 *               totalItems: 150
 *               items:
 *                 - id: 1
 *                   username: "admin"
 *                   role: "admin"
 *                   email: "admin@example.com"
 *                   createdAt: "2024-01-01T10:00:00Z"
 *                   updatedAt: "2024-01-15T10:30:00Z"
 *                 - id: 2
 *                   username: "vasya"
 *                   role: "user"
 *                   email: "vasya@example.com"
 *                   createdAt: "2024-01-02T11:00:00Z"
 *                   updatedAt: "2024-01-15T11:30:00Z"
 *               totalPages: 15
 *               currentPage: 1
 *               pageSize: 10
 *       401:
 *         description: Пользователь не аутентифицирован
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Необходима аутентификация"
 *       403:
 *         description: Недостаточно прав (требуется роль администратора)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Недостаточно прав для выполнения операции"
 *       500:
 *         description: Внутренняя ошибка сервера
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Ошибка при получении списка пользователей"
 *   */
  router.get("/users", ensureAdmin, admin.findAllUsers);

  /**
   * @swagger
   * /api/admin/users/{id}:
   *   get:
   *     summary: Получить информацию о конкретном пользователе
   *     description: Получение подробной информации о пользователе по его ID (только для администраторов)
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID пользователя
   *     responses:
   *       200:
   *         description: Информация о пользователе успешно получена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       401:
   *         description: Пользователь не аутентифицирован
   *       403:
   *         description: Недостаточно прав (требуется роль администратора)
   *       404:
   *         description: Пользователь не найден
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Пользователь с ID 999 не найден"
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.get("/users/:id", ensureAdmin, admin.findUserById);

  /**
   * @swagger
   * /api/admin/users/{id}:
   *   put:
   *     summary: Обновить информацию о пользователе
   *     description: Изменение данных пользователя (только для администраторов)
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID пользователя
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               username:
   *                 type: string
   *                 description: Новое имя пользователя
   *                 example: "new_username"
   *               role:
   *                 type: string
   *                 enum: [user, admin]
   *                 description: Новая роль пользователя
   *                 example: "admin"
   *               email:
   *                 type: string
   *                 format: email
   *                 description: Новый email пользователя
   *                 example: "new_email@example.com"
   *     responses:
   *       200:
   *         description: Информация о пользователе успешно обновлена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       400:
   *         description: Ошибка валидации данных
   *       401:
   *         description: Пользователь не аутентифицирован
   *       403:
   *         description: Недостаточно прав (требуется роль администратора)
   *       404:
   *         description: Пользователь не найден
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.put("/users/:id", ensureAdmin, admin.updateUser);

  /**
   * @swagger
   * /api/admin/users/{id}:
   *   delete:
   *     summary: Удалить пользователя
   *     description: Удаление пользователя из системы (только для администраторов)
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID пользователя
   *     responses:
   *       200:
   *         description: Пользователь успешно удален
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Пользователь успешно удален"
   *       401:
   *         description: Пользователь не аутентифицирован
   *       403:
   *         description: Недостаточно прав (требуется роль администратора)
   *       404:
   *         description: Пользователь не найден
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.delete("/users/:id", ensureAdmin, admin.deleteUser);

  /**
   * @swagger
   * /api/admin/stats:
   *   get:
   *     summary: Получить статистику системы
   *     description: Получение статистической информации о системе (количество пользователей, картин и т.д.)
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     responses:
   *       200:
   *         description: Статистика успешно получена
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 users:
   *                   type: object
   *                   properties:
   *                     total:
   *                       type: integer
   *                       example: 150
   *                     admins:
   *                       type: integer
   *                       example: 5
   *                     regularUsers:
   *                       type: integer
   *                       example: 145
   *                     adminPercentage:
   *                       type: string
   *                       example: "3.33"
   *                 pictures:
   *                   type: object
   *                   properties:
   *                     total:
   *                       type: integer
   *                       example: 500
   *                     averagePrice:
   *                       type: string
   *                       example: "2500.50"
   *                     byStyle:
   *                       type: object
   *                       example:
   *                         impressionism: 150
   *                         abstract: 100
   *                         modern: 250
   *                 goodsGroups:
   *                   type: object
   *                   properties:
   *                     total:
   *                       type: integer
   *                       example: 20
   *                 system:
   *                   type: object
   *                   properties:
   *                     uptime:
   *                       type: number
   *                       example: 3600
   *                     timestamp:
   *                       type: string
   *                       format: date-time
   *                       example: "2024-01-15T10:30:00Z"
   *       401:
   *         description: Пользователь не аутентифицирован
   *       403:
   *         description: Недостаточно прав (требуется роль администратора)
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.get("/stats", ensureAdmin, admin.getStats);

  /**
   * @swagger
   * /api/admin/users/role/{role}:
   *   get:
   *     summary: Получить пользователей по роли
   *     description: Получение списка пользователей с определенной ролью (только для администраторов)
   *     tags: [Administration]
   *     security:
   *       - cookieAuth: []
   *     parameters:
   *       - in: path
   *         name: role
   *         required: true
   *         schema:
   *           type: string
   *           enum: [user, admin]
   *         description: Роль пользователей для фильтрации
   *     responses:
   *       200:
   *         description: Список пользователей с указанной ролью
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 role:
   *                   type: string
   *                   example: "user"
   *                 count:
   *                   type: integer
   *                   example: 145
   *                 users:
   *                   type: array
   *                   items:
   *                     $ref: '#/components/schemas/User'
   *             example:
   *               role: "user"
   *               count: 145
   *               users:
   *                 - id: 2
   *                   username: "vasya"
   *                   role: "user"
   *                   email: "vasya@example.com"
   *                   createdAt: "2024-01-02T11:00:00Z"
   *                   updatedAt: "2024-01-15T11:30:00Z"
   *                 - id: 3
   *                   username: "petya"
   *                   role: "user"
   *                   email: "petya@example.com"
   *                   createdAt: "2024-01-03T12:00:00Z"
   *                   updatedAt: "2024-01-15T12:30:00Z"
   *       400:
   *         description: Некорректная роль
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Некорректная роль. Допустимые значения: user, admin"
   *       401:
   *         description: Пользователь не аутентифицирован
   *       403:
   *         description: Недостаточно прав (требуется роль администратора)
   *       500:
   *         description: Внутренняя ошибка сервера
   */
  router.get("/users/role/:role", ensureAdmin, admin.getUsersByRole);

  // Базовый URL
  app.use('/api/admin', router);
};