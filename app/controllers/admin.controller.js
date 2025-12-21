// app/controllers/admin.controller.js
const db = require("../models");
const User = db.user;
const Picture = db.picture;
const GoodsGroup = db.goodsgroup;
const { Op } = require("sequelize");

/**
 * Получить список всех пользователей с пагинацией
 */
exports.findAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;
    const offset = (page - 1) * size;
    
    const { username, role } = req.query;
    let whereCondition = {};
    
    if (username) {
      whereCondition.username = { [Op.iLike]: `%${username}%` };
    }
    
    if (role) {
      whereCondition.role = role;
    }
    
    const { count, rows } = await User.findAndCountAll({
      where: whereCondition,
      attributes: ['id', 'username', 'role', 'email', 'createdAt', 'updatedAt'],
      limit: size,
      offset: offset,
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      totalItems: count,
      items: rows,
      totalPages: Math.ceil(count / size),
      currentPage: page,
      pageSize: size
    });
  } catch (error) {
    console.error('Ошибка при получении пользователей:', error);
    res.status(500).json({ 
      error: 'Ошибка при получении списка пользователей',
      details: error.message 
    });
  }
};

/**
 * Получить информацию о конкретном пользователе по ID
 */
exports.findUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'username', 'role', 'email', 'createdAt', 'updatedAt']
    });
    
    if (!user) {
      return res.status(404).json({ 
        error: `Пользователь с ID ${req.params.id} не найден` 
      });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Ошибка при получении пользователя:', error);
    res.status(500).json({ 
      error: 'Ошибка при получении информации о пользователе',
      details: error.message 
    });
  }
};

/**
 * Обновить информацию о пользователе
 */
exports.updateUser = async (req, res) => {
  try {
    const { username, role, email } = req.body;
    const userId = req.params.id;
    
    // Проверяем, существует ли пользователь
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        error: `Пользователь с ID ${userId} не найден` 
      });
    }
    
    // Проверяем уникальность username (если меняется)
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({ 
          error: 'Пользователь с таким именем уже существует' 
        });
      }
    }
    
    // Проверяем уникальность email (если меняется)
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ 
          error: 'Пользователь с таким email уже существует' 
        });
      }
    }
    
    // Обновляем данные
    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (role !== undefined) updateData.role = role;
    if (email !== undefined) updateData.email = email;
    
    await user.update(updateData);
    
    // Возвращаем обновленные данные
    const updatedUser = await User.findByPk(userId, {
      attributes: ['id', 'username', 'role', 'email', 'createdAt', 'updatedAt']
    });
    
    res.json(updatedUser);
  } catch (error) {
    console.error('Ошибка при обновлении пользователя:', error);
    res.status(500).json({ 
      error: 'Ошибка при обновлении информации о пользователе',
      details: error.message 
    });
  }
};

/**
 * Удалить пользователя
 */
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Проверяем, существует ли пользователь
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ 
        error: `Пользователь с ID ${userId} не найден` 
      });
    }
    
    // Нельзя удалить самого себя
    if (user.id === req.user.id) {
      return res.status(400).json({ 
        error: 'Нельзя удалить свой собственный аккаунт' 
      });
    }
    
    // Удаляем все картины пользователя (если нужно)
    await Picture.destroy({ where: { userId: userId } });
    
    // Удаляем пользователя
    await user.destroy();
    
    res.json({ 
      message: `Пользователь с ID ${userId} успешно удален`,
      deletedUserId: userId 
    });
  } catch (error) {
    console.error('Ошибка при удалении пользователя:', error);
    res.status(500).json({ 
      error: 'Ошибка при удалении пользователя',
      details: error.message 
    });
  }
};

/**
 * Получить статистику системы
 */
exports.getStats = async (req, res) => {
  try {
    // Получаем общую статистику по пользователям
    const totalUsers = await User.count();
    const adminUsers = await User.count({ where: { role: 'admin' } });
    const regularUsers = await User.count({ where: { role: 'user' } });
    
    // Получаем статистику по картинам
    const totalPictures = await Picture.count();
    const avgPriceResult = await Picture.findOne({
      attributes: [
        [db.Sequelize.fn('AVG', db.Sequelize.col('price')), 'averagePrice']
      ]
    });
    const averagePrice = avgPriceResult ? parseFloat(avgPriceResult.dataValues.averagePrice) || 0 : 0;
    
    // Статистика по стилям картин
    const stylesStats = await Picture.findAll({
      attributes: [
        'style',
        [db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'count']
      ],
      where: {
        style: {
          [Op.ne]: null
        }
      },
      group: ['style'],
      order: [[db.Sequelize.fn('COUNT', db.Sequelize.col('id')), 'DESC']],
      limit: 5
    });
    
    // Статистика по группам товаров
    const totalGoodsGroups = await GoodsGroup.count();
    
    res.json({
      users: {
        total: totalUsers,
        admins: adminUsers,
        regularUsers: regularUsers,
        adminPercentage: totalUsers > 0 ? ((adminUsers / totalUsers) * 100).toFixed(2) : 0
      },
      pictures: {
        total: totalPictures,
        averagePrice: averagePrice.toFixed(2),
        byStyle: stylesStats.reduce((acc, stat) => {
          acc[stat.style || 'Не указан'] = stat.dataValues.count;
          return acc;
        }, {})
      },
      goodsGroups: {
        total: totalGoodsGroups
      },
      system: {
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Ошибка при получении статистики:', error);
    res.status(500).json({ 
      error: 'Ошибка при получении статистики системы',
      details: error.message 
    });
  }
};

/**
 * Получить пользователей по роли (дополнительный метод)
 */
exports.getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ 
        error: 'Некорректная роль. Допустимые значения: user, admin' 
      });
    }
    
    const users = await User.findAll({
      where: { role },
      attributes: ['id', 'username', 'email', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      role: role,
      count: users.length,
      users: users
    });
  } catch (error) {
    console.error('Ошибка при получении пользователей по роли:', error);
    res.status(500).json({ 
      error: 'Ошибка при получении пользователей',
      details: error.message 
    });
  }
};