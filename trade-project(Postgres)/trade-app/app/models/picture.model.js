// app/models/picture.model.js - Модель картины с системой пассивного дохода и продажи
// ИСПРАВЛЕНО: убрана isUrl валидация для поддержки Base64 изображений
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Picture extends Model {
    
    // Метод для расчета накопленного дохода с момента последнего сбора
    calculateAccumulatedIncome() {
      if (!this.lastHarvest || !this.yieldRate) {
        return 0;
      }
      
      const now = new Date();
      const lastHarvest = new Date(this.lastHarvest);
      
      // Получаем разницу в миллисекундах и переводим в минуты
      const minutesPassed = (now - lastHarvest) / (1000 * 60);
      
      // Рассчитываем доход: yieldRate * минуты
      const income = parseFloat(this.yieldRate) * minutesPassed;
      
      // Возвращаем результат, если он больше 0
      return income > 0 ? income : 0;
    }
    
    // Метод для сбора накопленного дохода
    harvestIncome() {
      const income = this.calculateAccumulatedIncome();
      if (income > 0) {
        this.lastHarvest = new Date();
        this.totalEarned = parseFloat(this.totalEarned || 0) + income;
      }
      return income;
    }
    
    // Метод для выставления на продажу
    putOnSale(price) {
      this.onSale = true;
      this.price = price || this.price;
      return this;
    }
    
    // Метод для снятия с продажи
    removeFromSale() {
      this.onSale = false;
      return this;
    }
    
    // Метод для проверки, можно ли собирать доход
    canHarvest(minutes = 0.0167) {
      if (!this.lastHarvest) return true;
      
      const now = new Date();
      const lastHarvest = new Date(this.lastHarvest);
      const minutesPassed = (now - lastHarvest) / (1000 * 60);
      
      return minutesPassed >= minutes;
    }
    
    static associate(models) {
      // Связь: Картина принадлежит пользователю
      Picture.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'owner'
      });
      
      // Связь: Картина может иметь транзакции покупки/продажи
      Picture.hasMany(models.Transaction, {
        foreignKey: 'pictureId',
        as: 'transactions'
      });
      
      // Связь: Картина принадлежит художнику
      Picture.belongsTo(models.Artist, {
        foreignKey: 'artistId',
        as: 'artist'
      });
    }
  }
  
  Picture.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: 'Название картины обязательно для заполнения'
        },
        notEmpty: {
          msg: 'Название картины не может быть пустым'
        },
        len: {
          args: [1, 100],
          msg: 'Название картины должно содержать от 1 до 100 символов'
        }
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: {
          args: [0, 1000],
          msg: 'Описание не должно превышать 1000 символов'
        }
      }
    },
    // ИСПРАВЛЕНО: изменен тип на TEXT и убрана isUrl валидация для поддержки Base64
    imageUrl: {
      type: DataTypes.TEXT, // Изменено с STRING на TEXT для поддержки длинных Base64 строк
      allowNull: false,
      validate: {
        notNull: {
          msg: 'URL изображения обязателен'
        },
        notEmpty: {
          msg: 'URL изображения не может быть пустым'
        },
        // УБРАНА ВАЛИДАЦИЯ isUrl, которая вызывала ошибку для Base64 изображений
        // Теперь принимаем любые строки (http://, https://, data:image/...)
        customValidator(value) {
          if (!value || value.trim() === '') {
            throw new Error('URL изображения не может быть пустым');
          }
          // Проверяем минимальную длину для валидного URL или Base64
          if (value.length < 10) {
            throw new Error('Слишком короткое значение для изображения');
          }
          // Проверяем, что это либо http(s) URL, либо data:image Base64
          if (!value.startsWith('http://') && 
              !value.startsWith('https://') && 
              !value.startsWith('data:image/')) {
            throw new Error('Изображение должно быть ссылкой (http:// или https://) или Base64 строкой (data:image/)');
          }
        }
      }
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 100.00,
      validate: {
        isDecimal: {
          msg: 'Цена должна быть числом'
        },
        min: {
          args: [0],
          msg: 'Цена не может быть отрицательной'
        },
        max: {
          args: [1000000],
          msg: 'Цена не может превышать 1,000,000'
        }
      }
    },
    // Год создания картины
    year: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        isInt: {
          msg: 'Год должен быть целым числом'
        },
        min: {
          args: [1000],
          msg: 'Год должен быть не менее 1000'
        },
        max: {
          args: [new Date().getFullYear() + 10],
          msg: `Год не может быть позже ${new Date().getFullYear() + 10}`
        }
      }
    },
    // Стиль картины (оставляем для обратной совместимости)
    style: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'Классика',
      validate: {
        len: {
          args: [0, 50],
          msg: 'Стиль не должен превышать 50 символов'
        }
      }
    },
    // Эпоха/период искусства
    era: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Ренессанс',
      validate: {
        len: {
          args: [0, 50],
          msg: 'Эпоха не должна превышать 50 символов'
        }
      }
    },
    // Размер картины (для обратной совместимости)
    size: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'Стандарт',
      validate: {
        len: {
          args: [0, 50],
          msg: 'Размер не должен превышать 50 символов'
        }
      }
    },
    // Категория размера (новая)
    sizeCategory: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Стандарт',
      validate: {
        len: {
          args: [0, 50],
          msg: 'Категория размера не должна превышать 50 символов'
        }
      }
    },
    // Вертикальный фокус изображения (0-100%)
    focusY: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 50,
      validate: {
        isInt: {
          msg: 'Фокус должен быть целым числом'
        },
        min: {
          args: [0],
          msg: 'Фокус должен быть от 0 до 100'
        },
        max: {
          args: [100],
          msg: 'Фокус должен быть от 0 до 100'
        }
      }
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      },
      validate: {
        notNull: {
          msg: 'ID пользователя обязательно для заполнения'
        }
      }
    },
    // ID художника
    artistId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'artists',
        key: 'id'
      },
      validate: {
        notNull: {
          msg: 'ID художника обязательно для заполнения'
        }
      }
    },
    // Ставка пассивного дохода (в минуту)
    yieldRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 10.00,
      validate: {
        isDecimal: {
          msg: 'Ставка дохода должна быть числом'
        },
        min: {
          args: [0],
          msg: 'Ставка дохода не может быть отрицательной'
        },
        max: {
          args: [1000],
          msg: 'Ставка дохода не может превышать 1000 в минуту'
        }
      }
    },
    // Время последнего сбора дохода
    lastHarvest: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    // Выставлена ли на продажу
    onSale: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    // Дополнительные поля для статистики
    totalEarned: {
      type: DataTypes.DECIMAL(20, 2),
      allowNull: false,
      defaultValue: 0.00,
      validate: {
        isDecimal: {
          msg: 'Общий заработок должен быть числом'
        },
        min: {
          args: [0],
          msg: 'Общий заработок не может быть отрицательным'
        }
      }
    },
    timesSold: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isInt: {
          msg: 'Количество продаж должно быть целым числом'
        },
        min: {
          args: [0],
          msg: 'Количество продаж не может быть отрицательным'
        }
      }
    }
  }, {
    sequelize,
    modelName: 'Picture',
    tableName: 'pictures',
    timestamps: true,
    underscored: false,
    hooks: {
      beforeValidate: (picture) => {
        // Форматирование числовых полей
        ['price', 'yieldRate', 'totalEarned'].forEach(field => {
          if (picture[field] !== undefined && picture[field] !== null) {
            const value = parseFloat(picture[field]);
            if (!isNaN(value)) {
              picture[field] = Math.round(value * 100) / 100;
            }
          }
        });
        
        // Убедимся, что lastHarvest установлено для новых записей
        if (!picture.lastHarvest && picture.isNewRecord) {
          picture.lastHarvest = new Date();
        }
        
        // Устанавливаем значения по умолчанию для новых полей
        if (picture.isNewRecord) {
          if (!picture.era) picture.era = 'Ренессанс';
          if (picture.focusY === undefined || picture.focusY === null) picture.focusY = 50;
          if (!picture.sizeCategory) picture.sizeCategory = picture.size || 'Стандарт';
          if (!picture.style) picture.style = 'Классика';
          if (!picture.year) picture.year = new Date().getFullYear();
        }
        
        // Синхронизируем size и sizeCategory для обратной совместимости
        if (picture.sizeCategory && !picture.size) {
          picture.size = picture.sizeCategory;
        }
      },
      
      afterCreate: async (picture, options) => {
        console.log(`🎨 Создана новая картина "${picture.title}"`);
        console.log(`   Эпоха: ${picture.era}, Фокус: ${picture.focusY}%, Размер: ${picture.sizeCategory}`);
      },
      
      afterUpdate: async (picture, options) => {
        if (picture.changed('onSale')) {
          console.log(`🔄 Картина "${picture.title}" ${picture.onSale ? 'выставлена на продажу' : 'снята с продажи'}`);
        }
      }
    },
    defaultScope: {
      attributes: {
        exclude: []
      }
    },
    scopes: {
      onSale: {
        where: {
          onSale: true
        }
      },
      byUser: function(userId) {
        return {
          where: {
            userId: userId
          }
        };
      },
      withHarvestableIncome: {
        where: {
          yieldRate: {
            [sequelize.Sequelize.Op.gt]: 0
          }
        }
      },
      withOwner: {
        include: [{
          model: sequelize.models.User,
          as: 'owner',
          attributes: ['id', 'username', 'balance']
        }]
      },
      withArtist: {
        include: [{
          model: sequelize.models.Artist,
          as: 'artist',
          attributes: ['id', 'name']
        }]
      },
      full: {
        include: [
          {
            model: sequelize.models.User,
            as: 'owner',
            attributes: ['id', 'username', 'balance']
          },
          {
            model: sequelize.models.Artist,
            as: 'artist',
            attributes: ['id', 'name']
          }
        ]
      }
    }
  });
  
  return Picture;
};