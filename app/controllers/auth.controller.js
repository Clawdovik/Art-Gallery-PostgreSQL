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
    
    console.log(`🔐 Попытка входа для пользователя: ${username}`);
    
    // ВАЖНО: Используем scope 'withPassword' чтобы получить пароль из базы
    const user = await db.user.scope('withPassword').findOne({ 
      where: { username } 
    });
    
    if (!user) {
      console.log(`❌ Пользователь '${username}' не найден`);
      return res.status(401).json({ error: "Неверное имя пользователя или пароль" });
    }

    console.log(`✅ Найден пользователь: ${user.username}, ID: ${user.id}`);
    console.log(`📝 Пароль загружен из базы: ${user.password ? 'ДА' : 'НЕТ'}`);
    console.log(`   Формат пароля: ${user.password ? user.password.substring(0, 30) + '...' : 'НЕТ'}`);
    
    let isValid = false;
    
    // Проверяем, загрузился ли пароль
    if (!user.password) {
      console.error('❌ КРИТИЧЕСКАЯ ОШИБКА: Пароль не загружен из базы!');
      console.error('   Возможные причины:');
      console.error('   1. Scope "withPassword" не работает');
      console.error('   2. Пароль не существует в базе');
      console.error('   3. Проблема с определением модели');
      
      // Пробуем загрузить пользователя без scope для диагностики
      const userWithoutScope = await db.user.findOne({ where: { username } });
      console.error('   Данные без scope:', {
        id: userWithoutScope?.id,
        username: userWithoutScope?.username,
        hasPassword: !!userWithoutScope?.password
      });
      
      return res.status(500).json({ error: "Внутренняя ошибка сервера" });
    }
    
    // Пробуем использовать метод validatePassword из модели
    if (typeof user.validatePassword === 'function') {
      console.log('🔄 Используем метод validatePassword() из модели');
      isValid = await user.validatePassword(password);
    } else {
      console.log('🔄 Используем bcrypt.compare() напрямую');
      
      // Проверяем формат пароля перед сравнением
      if (!user.password.startsWith('$2')) {
        console.error(`❌ Пароль не в bcrypt формате! Начинается с: "${user.password.substring(0, 10)}"`);
        console.error(`   Возможно, пароль не хеширован или поврежден`);
        
        // Попробуем захешировать пароль на лету (для теста)
        try {
          console.log('🔄 Пробуем хешировать пароль для сравнения...');
          const hashedInput = await bcrypt.hash(password, 10);
          isValid = hashedInput === user.password;
        } catch (hashError) {
          console.error('❌ Ошибка при хешировании:', hashError);
          isValid = false;
        }
      } else {
        isValid = await bcrypt.compare(password, user.password);
      }
    }
    
    console.log(`📊 Результат проверки пароля: ${isValid}`);
    
    if (!isValid) {
      console.log(`🔍 Детали для отладки:`);
      console.log(`   Введенный пароль: "${password}" (${password.length} символов)`);
      console.log(`   Пароль в базе: ${user.password.length} символов`);
      console.log(`   Начинается с: ${user.password.substring(0, 10)}...`);
      console.log(`   Похож на bcrypt: ${user.password.startsWith('$2') ? 'ДА' : 'НЕТ'}`);
      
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

    console.log(`🎉 Успешный вход! Пользователь: ${user.username}, роль: ${user.role}`);
    res.json(userResponse);
  } catch (err) {
    console.error("❌ Ошибка входа:", err.message);
    console.error("Stack trace:", err.stack);
    res.status(500).json({ error: err.message || String(err) });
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