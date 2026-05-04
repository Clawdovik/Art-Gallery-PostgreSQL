// app/models/user.model.js - ИСПРАВЛЕННАЯ версия метода validatePassword() С ДОБАВЛЕННЫМ БАЛАНСОМ
'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcrypt');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    
    // Метод для проверки пароля - ИСПРАВЛЕННЫЙ
    async validatePassword(password) {
      console.log('🔐 validatePassword вызван');
      console.log(`   Тип password: ${typeof password}, значение: "${password}"`);
      console.log(`   Тип this.password: ${typeof this.password}, превью: ${this.password ? this.password.substring(0, 30) + '...' : 'NULL'}`);
      
      // Проверяем, что оба аргумента существуют и являются строками
      if (typeof password !== 'string' || !password.trim()) {
        console.error('❌ validatePassword: Неверный формат входного пароля');
        return false;
      }
      
      if (typeof this.password !== 'string' || !this.password) {
        console.error('❌ validatePassword: Пароль в базе отсутствует или имеет неверный формат');
        return false;
      }
      
      // Проверяем, что пароль в базе в bcrypt формате
      if (!this.password.startsWith('$2')) {
        console.error('❌ validatePassword: Пароль в базе не в bcrypt формате');
        console.error(`   Начинается с: ${this.password.substring(0, 10)}`);
        return false;
      }
      
      try {
        console.log('🔄 Выполняем bcrypt.compare()...');
        const result = await bcrypt.compare(password, this.password);
        console.log(`✅ Результат сравнения: ${result}`);
        return result;
      } catch (error) {
        console.error('❌ Ошибка при проверке пароля:', error.message);
        console.error('   Детали ошибки:', {
          inputPasswordLength: password.length,
          storedPasswordLength: this.password.length,
          storedPasswordPrefix: this.password.substring(0, 30) + '...',
          errorName: error.name
        });
        return false;
      }
    }
    
    // Метод для проверки достаточности баланса
    hasSufficientBalance(amount) {
      return Number(this.balance) >= Number(amount);
    }
    
    // Метод для добавления средств
    addFunds(amount) {
      const currentBalance = Number(this.balance);
      const amountToAdd = Number(amount);
      this.balance = currentBalance + amountToAdd;
      return this.balance;
    }
    
    // Метод для списания средств
    deductFunds(amount) {
      const currentBalance = Number(this.balance);
      const amountToDeduct = Number(amount);
      if (currentBalance >= amountToDeduct) {
        this.balance = currentBalance - amountToDeduct;
        return this.balance;
      }
      throw new Error('Недостаточно средств');
    }
    
    // Метод для скрытия пароля при сериализации
    toJSON() {
      const values = Object.assign({}, this.get());
      delete values.password;
      return values;
    }
    
    static associate(models) {
      // Добавляем связь: Пользователь имеет много картин
      User.hasMany(models.Picture, { foreignKey: 'userId', as: 'pictures' });
    }
  }
  
  User.init({
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: 'Пользователь с таким именем уже существует'
      },
      validate: {
        isAlphanumeric: {
          msg: 'Имя пользователя может содержать только буквы и цифры'
        },
        len: {
          args: [3, 30],
          msg: 'Имя пользователя должно содержать от 3 до 30 символов'
        },
        notNull: {
          msg: 'Имя пользователя обязательно для заполнения'
        },
        notEmpty: {
          msg: 'Имя пользователя не может быть пустым'
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: 'Пароль обязателен для заполнения'
        },
        notEmpty: {
          msg: 'Пароль не может быть пустым'
        },
        len: {
          args: [6, 100],
          msg: 'Пароль должен содержать от 6 до 100 символов'
        }
      }
    },
    // РОЛЬ ПОЛЬЗОВАТЕЛЯ
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'user',
      validate: {
        isIn: {
          args: [['user', 'admin']],
          msg: 'Роль может быть только "user" или "admin"'
        },
        notNull: {
          msg: 'Роль обязательна для заполнения'
        }
      }
    },
    // ДОБАВЛЕННОЕ ПОЛЕ: EMAIL
    email: {
      type: DataTypes.STRING,
      allowNull: true, // Может быть пустым
      unique: {
        msg: 'Пользователь с таким email уже существует'
      },
      validate: {
        isEmail: {
          msg: 'Некорректный формат email'
        },
        len: {
          args: [0, 100], // 0 для случая null
          msg: 'Email не должен превышать 100 символов'
        }
      },
      // Добавляем геттер для приведения к нижнему регистру
      get() {
        const rawValue = this.getDataValue('email');
        return rawValue ? rawValue.toLowerCase() : null;
      },
      // Добавляем сеттер для приведения к нижнему регистру
      set(value) {
        this.setDataValue('email', value ? value.toLowerCase().trim() : null);
      }
    },
    // ДОБАВЛЕННОЕ ПОЛЕ: БАЛАНС
    balance: {
      type: DataTypes.DECIMAL(20, 2),
      allowNull: false,
      defaultValue: 1000.00, // Стартовый капитал
      validate: {
        isDecimal: {
          msg: 'Баланс должен быть числом'
        },
        min: {
          args: [0],
          msg: 'Баланс не может быть отрицательным'
        },
        max: {
          args: [10000000], // Максимальный баланс 10 миллионов
          msg: 'Баланс не может превышать 10,000,000'
        }
      },
      // Геттер для удобного получения числового значения
      get() {
        const rawValue = this.getDataValue('balance');
        return rawValue ? parseFloat(rawValue) : 0.00;
      }
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true, // Включаем автоматические поля createdAt и updatedAt
    underscored: false, // Используем camelCase для полей
    // Хуки (hooks) для хеширования пароля перед созданием пользователя
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          try {
            console.log(`🔐 Хеширование пароля для пользователя: ${user.username}`);
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
            console.log(`✅ Пароль захеширован, превью: ${user.password.substring(0, 30)}...`);
          } catch (error) {
            console.error('❌ Ошибка при хешировании пароля:', error);
            throw error;
          }
        }
      },
      beforeUpdate: async (user) => {
        // Хешируем, только если пароль был изменен
        if (user.changed('password')) {
          try {
            console.log(`🔐 Обновление хеша пароля для пользователя: ${user.username}`);
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
          } catch (error) {
            console.error('❌ Ошибка при обновлении пароля:', error);
            throw error;
          }
        }
      },
      beforeValidate: (user) => {
        // Приводим email к нижнему регистру перед валидацией
        if (user.email && user.email !== user.email.toLowerCase()) {
          user.email = user.email.toLowerCase();
        }
        
        // Проверяем и форматируем баланс
        if (user.balance !== undefined && user.balance !== null) {
          // Преобразуем баланс к числу
          const balanceValue = parseFloat(user.balance);
          if (isNaN(balanceValue)) {
            throw new Error('Баланс должен быть числом');
          }
          // Округляем до 2 знаков после запятой
          user.balance = Math.round(balanceValue * 100) / 100;
        }
      }
    },
    // Добавляем скоупы для удобства
    defaultScope: {
      attributes: { exclude: ['password'] } // Исключаем пароль по умолчанию
    },
    scopes: {
      withPassword: {
        attributes: { include: ['password'] } // Включаем пароль при необходимости
      },
      withBalance: {
        attributes: { include: ['balance'] } // Включаем баланс при необходимости
      }
    }
  });
  
  return User;
};