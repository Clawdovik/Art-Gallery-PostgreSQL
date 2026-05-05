// app/controllers/auth.controller.js - ИСПРАВЛЕННАЯ версия
const db = require("../models");
const bcrypt = require('bcrypt');

// Регистрация
exports.register = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Имя пользователя и пароль обязательны" });
  }

  try {
    if (!db.user) {
      console.error("❌ Модель 'user' не найдена.");
      return res.status(500).json({ error: "Модель пользователя не настроена на сервере" });
    }

    const existingUser = await db.user.findOne({ where: { username } });
    if (existingUser) {
      return res.status(409).json({ error: "Пользователь с таким именем уже существует" });
    }

    const newUser = await db.user.create({ username, password, role: 'user' });

    req.session.userId = newUser.id;
    req.session.username = newUser.username;
    req.session.role = newUser.role;

    res.status(201).json({ id: newUser.id, username: newUser.username, role: newUser.role });
  } catch (err) {
    console.error("❌ Ошибка регистрации:", err);
    res.status(500).json({ error: err.message || String(err) });
  }
};

// Вход - ИСПРАВЛЕННАЯ версия с использованием scope 'withPassword'
exports.login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Имя пользователя и пароль обязательны" });
  }

  try {
    if (!db.user) {
      console.error("❌ Модель 'user' не найдена.");
      return res.status(500).json({ error: "Модель пользователя не настроена на сервере" });
    }
    
    // ВАЖНО: Используем scope 'withPassword' чтобы получить пароль из базы
    const user = await db.user.scope('withPassword').findOne({ 
      where: { username } 
    });
    
    if (!user) {
      return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
    }
    
    let isValid = false;
    
    // Проверяем, загрузился ли пароль
    if (!user.password) {
      console.error('❌ Ошибка входа: пароль пользователя недоступен для проверки.');
      return res.status(500).json({ error: "Внутренняя ошибка сервера" });
    }
    
    // Пробуем использовать метод validatePassword из модели
    if (typeof user.validatePassword === 'function') {
      isValid = await user.validatePassword(password);
    } else {
      // Проверяем формат пароля перед сравнением
      if (!user.password.startsWith('$2')) {
        // Невалидный формат хеша в базе.
        isValid = false;
      } else {
        isValid = await bcrypt.compare(password, user.password);
      }
    }
    
    if (!isValid) {
      return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
    }

    // Успешный вход - создаем сессию
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.role = user.role;
    
    // Добавляем email в ответ, если он есть
    const userResponse = {
      id: user.id, 
      username: user.username, 
      role: user.role
    };
    
    if (user.email) {
      userResponse.email = user.email;
    }

    res.json(userResponse);
  } catch (err) {
    console.error("❌ Ошибка входа:", err.message);
    res.status(500).json({ error: "Внутренняя ошибка сервера" });
  }
};

// Выход
exports.logout = (req, res) => {
  if (!req.session) {
    return res.json({ message: "Сессия отсутствует" });
  }
  req.session.destroy(err => {
    if (err) {
      console.error("❌ Ошибка при уничтожении сессии:", err);
      return res.status(500).json({ error: "Не удалось выйти из системы" });
    }
    res.json({ message: "Выход выполнен успешно" });
  });
};

// Получение информации о сессии
exports.getSession = (req, res) => {
  if (req.session && req.session.userId) {
    res.json({ 
      isAuthenticated: true, 
      userId: req.session.userId, 
      username: req.session.username,
      role: req.session.role
    });
  } else {
    res.json({ isAuthenticated: false });
  }
};