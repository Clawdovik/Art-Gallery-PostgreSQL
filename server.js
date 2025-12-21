// server.js 
require('dotenv').config();
const express = require("express");
const db = require("./app/models");
const swaggerUi = require('swagger-ui-express'); 
const swaggerJsDoc = require('swagger-jsdoc');  
const path = require("path");

// === Сессии, bcrypt и конфиг БД для PgSession
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const dbConfig = require('./app/config/db.config.js');

const app = express();
const PORT = process.env.PORT || parseInt(process.env.NODE_LOCAL_PORT) || 6868;

async function startServer() {
  try {
    console.log(`🚀 Сервер будет запущен на порту: ${PORT}`);
    console.log(`🌍 Режим: ${process.env.NODE_ENV || 'development'}`);

    // Middleware
    app.use(express.json());
    app.use(express.static(path.join(__dirname, 'public')));

    // === Настройка хранилища сессий (Postgres)
    const connectionString = `postgres://${dbConfig.USER}:${dbConfig.PASSWORD}@${dbConfig.HOST}:${dbConfig.PORT}/${dbConfig.DB}`;
    const sessionStore = new PgSession({
      conString: connectionString,
      tableName: 'user_sessions',
    });

    app.use(session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || 'my-super-secret-key-12345',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 дней
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      }
    }));

    // Логирование всех запросов
    app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });

    // Синхронизация с БД
    await db.sequelize.sync({ alter: true }); 
    console.log("✅ База данных синхронизирована.");
    
    // Заполняем базу начальными данными (если есть)
    try {
      const seedInitialData = require('./app/seeders/initialData');
      await seedInitialData();
    } catch (error) {
      console.log("⚠️  Ошибка при заполнении начальных данных:", error.message);
    }

    // === Swagger Configuration ===
    const swaggerOptions = {
      swaggerDefinition: {
        openapi: '3.0.0',
        info: {
          title: 'Art Gallery API',
          version: '1.0.0',
          description: 'API для картинной галереи и управления товарами',
          contact: {
            name: 'API Support',
            email: 'support@artgallery.com'
          },
          license: {
            name: 'MIT',
            url: 'https://opensource.org/licenses/MIT'
          }
        },
        servers: [
          {
            url: `http://localhost:${PORT}`,
            description: 'Development server'
          },
          {
            url: `http://localhost:${PORT}/api`,
            description: 'Development API server'
          }
        ],
        components: {
          schemas: {
            ErrorResponse: {
              type: 'object',
              properties: {
                error: {
                  type: 'string',
                  description: 'Сообщение об ошибке'
                },
                details: {
                  type: 'object',
                  description: 'Дополнительные детали ошибки'
                }
              }
            },
            SuccessMessage: {
              type: 'object',
              properties: {
                message: {
                  type: 'string',
                  description: 'Сообщение об успешной операции'
                }
              }
            }
          },
          securitySchemes: {
            cookieAuth: {
              type: 'apiKey',
              in: 'cookie',
              name: 'connect.sid',
              description: 'Сессионная cookie для аутентификации'
            }
          }
        },
        security: [{
          cookieAuth: []
        }],
        tags: [
          {
            name: 'Authentication',
            description: 'Операции аутентификации и управления сессиями'
          },
          {
            name: 'Pictures',
            description: 'Операции с картинами'
          },
          {
            name: 'Administration',
            description: 'Административные операции (только для администраторов)'
          },
          {
            name: 'GoodsGroups',
            description: 'Операции с группами товаров'
          }
        ]
      },
      apis: [
        './app/routes/*.routes.js',
        './app/routes/*.js'
      ],
    };

    const swaggerDocs = swaggerJsDoc(swaggerOptions); 
    
    // Настройка Swagger UI
    const swaggerUiOptions = {
      explorer: true,
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: "Art Gallery API Documentation",
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        defaultModelsExpandDepth: 3,
        defaultModelExpandDepth: 3,
        displayRequestDuration: true,
        filter: true
      }
    };

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs, swaggerUiOptions));
    console.log("📚 Swagger документация доступна по адресу: http://localhost:" + PORT + "/api-docs");

    // ==================== РЕГИСТРАЦИЯ МАРШРУТОВ ====================
    // Мы подключаем наши новые файлы маршрутизации
    
    console.log("🔄 Регистрация маршрутов API...");

    require("./app/routes/auth.routes.js")(app);
    console.log("   - /api/auth (маршруты аутентификации) загружены.");

    require("./app/routes/picture.routes.js")(app);
    console.log("   - /api/pictures (маршруты картин) загружены.");
    
    require("./app/routes/admin.routes.js")(app);
    console.log("   - /api/admin (маршруты администрирования) загружены.");

    // Маршруты из Лабораторной №11
    require("./app/routes/goodsgroup.routes.js")(app);
    console.log("   - /api/goodsgroups (маршруты групп товаров) загружены.");

    console.log("✅ Все маршруты API зарегистрированы.");
    
    // ==================== ОБРАБОТКА ОСТАЛЬНЫХ ЗАПРОСОВ ====================
    
    // SPA Fallback - Отправка index.html для любых GET-запросов, не являющихся API
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });

    // Обработка 404 для API
    app.use("/api/*", (req, res) => {
      console.log(`❌ API маршрут не найден: ${req.method} ${req.originalUrl}`);
      res.status(404).json({ 
        error: "API маршрут не найден",
        path: req.originalUrl 
      });
    });

    // Обработка ошибок
    app.use((err, req, res, next) => {
      console.error("💥 Необработанная ошибка:", err);
      res.status(500).json({ 
        error: "Внутренняя ошибка сервера",
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
    });

    // Запуск сервера
    app.listen(PORT, () => {
      console.log(`✅ Сервер запущен. Прослушивание порта: ${PORT}`);
      console.log(`📡 API доступно по адресу: http://localhost:${PORT}/api`);
      console.log(`📚 Документация доступна по адресу: http://localhost:${PORT}/api-docs`);
      console.log(`🌐 Интерфейс приложения: http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("💥 Критическая ошибка при запуске сервера:", error);
    process.exit(1);
  }
}

startServer();