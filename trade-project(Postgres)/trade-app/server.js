// server.js 
require('dotenv').config();
const express = require("express");
const db = require("./app/models");
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require("path");

// === Сессии, bcrypt и конфиг БД для PgSession
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const dbConfig = require('./app/config/db.config.js');

const app = express();
const PORT = process.env.PORT || parseInt(process.env.NODE_LOCAL_PORT) || 6868;
const isProduction = process.env.NODE_ENV === 'production';
const sessionSecret = process.env.SESSION_SECRET || '';

// Загружаем Swagger файл
const swaggerDocument = YAML.load('./swagger.yaml');

async function startServer() {
    try {
        console.log(`🚀 Сервер будет запущен на порту: ${PORT}`);
        console.log(`🌍 Режим: ${process.env.NODE_ENV || 'development'}`);

        // Middleware - УВЕЛИЧИВАЕМ ЛИМИТ для загрузки изображений
        app.use(express.json({ limit: '50mb' }));
        app.use(express.urlencoded({ limit: '50mb', extended: true }));
        app.use(express.static(path.join(__dirname, 'public')));

        // === Настройка хранилища сессий (Postgres)
        const connectionString = `postgres://${dbConfig.USER}:${dbConfig.PASSWORD}@${dbConfig.HOST}:${dbConfig.PORT}/${dbConfig.DB}`;
        const sessionStore = new PgSession({
            conString: connectionString,
            tableName: 'user_sessions',
        });

        if (!sessionSecret) {
            if (isProduction) {
                throw new Error("SESSION_SECRET must be set in production");
            }
            console.warn("⚠️ SESSION_SECRET не задан. Используется dev-secret только для локальной разработки.");
        }

        if (isProduction) {
            app.set('trust proxy', 1);
        }

        app.use(session({
            store: sessionStore,
            secret: sessionSecret || 'dev-insecure-session-secret-change-me',
            resave: false,
            saveUninitialized: false,
            cookie: {
                maxAge: 24 * 60 * 60 * 1000, // 1 день
                httpOnly: true,
                secure: isProduction,
                sameSite: 'lax'
            }
        }));

        // Синхронизация БД
        console.log("🔄 Синхронизация базы данных...");
        const shouldAlterSchema = process.env.DB_SYNC_ALTER === 'true';
        await db.sequelize.sync(shouldAlterSchema ? { alter: true } : {});
        console.log("✅ База данных синхронизирована.");

        // ========== ИНИЦИАЛИЗАЦИЯ ДОСТИЖЕНИЙ (ТОЛЬКО ДОСТИЖЕНИЯ) ==========
        try {
            console.log("🏆 Проверка и инициализация достижений...");
            const initAchievements = require("./app/seeders/init-achievements.js");
            await initAchievements();
            console.log("✅ Инициализация достижений завершена");
        } catch (err) {
            console.log("⚠️ Не удалось загрузить инициализатор достижений:", err.message);
        }

        // ========== ЗАПУСК ПОЛНОГО СИДЕРА (ПОЛЬЗОВАТЕЛИ И КАРТИНЫ) ==========
        try {
            console.log("🌱 Проверка и наполнение базы данными (пользователи, картины)...");
            
            // Проверяем, есть ли уже пользователи
            const userCount = await db.user.count();
            
            if (userCount === 0) {
                console.log("📦 База пуста. Запускаем полный сидер...");
                const seedInitialData = require("./app/seeders/initialData.js");
                await seedInitialData();
                console.log("✅ Сидер успешно выполнен!");
            } else {
                console.log(`📊 В базе уже есть ${userCount} пользователей. Пропускаем сидер.`);
                console.log("   Чтобы перезапустить сидер, очистите базу данных.");
            }
        } catch (err) {
            console.log("⚠️ Ошибка при выполнении сидера:", err.message);
            console.log("   Продолжаем запуск сервера без наполнения данными");
        }

        // ==================== МАРШРУТЫ SWAGGER ====================
        app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
        console.log("📖 Swagger UI доступен по адресу: http://localhost:6868/api-docs");

        // ==================== РЕГИСТРАЦИЯ МАРШРУТОВ API ====================
        console.log("🔗 Регистрация маршрутов...");
        
        require("./app/routes/auth.routes")(app);
        console.log("  ✅ /api/auth (авторизация)");
        
        require("./app/routes/picture.routes")(app);
        console.log("  ✅ /api/pictures (картины)");
        
        require("./app/routes/trade.routes")(app);
        console.log("  ✅ /api/trade (торговля)");
        
        require("./app/routes/admin.routes")(app);
        console.log("  ✅ /api/admin (админ-панель)");
        
        require("./app/routes/goodsgroup.routes")(app);
        console.log("  ✅ /api/goodsgroups (группы товаров)");
        
        require("./app/routes/stats.routes")(app);
        console.log("  ✅ /api/stats (статистика и лидерборд)");
        
        // 🔥 МАРШРУТ ДЛЯ ДОСТИЖЕНИЙ
        require("./app/routes/achievements.routes")(app);
        console.log("  ✅ /api/achievements (достижения)");
        
        // 🔧 DEBUG МАРШРУТ (добавляем здесь)
        require("./app/routes/debug.routes")(app);
        console.log("  ✅ /api/debug (отладка)");

        require("./app/routes/health.routes")(app);
        console.log("  ✅ /api/health (проверка БД и версии)");

        console.log("✅ Все маршруты API зарегистрированы.");

        // ==================== ОБРАБОТКА ОСТАЛЬНЫХ ЗАПРОСОВ ====================

        // SPA Fallback - Отправка index.html для любых GET-запросов, не являющихся API
        app.get("*", (req, res, next) => {
            if (req.url.startsWith('/api') || req.url.startsWith('/api-docs')) return next();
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
            
            if (err.type === 'entity.too.large') {
                return res.status(413).json({
                    error: "Файл слишком большой. Максимальный размер: 50MB"
                });
            }
            
            res.status(500).json({
                error: "Внутренняя ошибка сервера",
                details: process.env.NODE_ENV === 'development' ? err.message : undefined
            });
        });

        // Запуск сервера
        app.listen(PORT, () => {
            console.log(`✅ Сервер запущен. Прослушивание порта: ${PORT}`);
            console.log(`📝 API документация: http://localhost:${PORT}/api-docs`);
            console.log(`🏆 Достижения API: http://localhost:${PORT}/api/achievements`);
            console.log(`🔧 Debug API: http://localhost:${PORT}/api/debug/db-check`);
            console.log(`❤️ Health: http://localhost:${PORT}/api/health`);
        });

    } catch (err) {
        console.error("❌ Ошибка при запуске сервера:", err);
        process.exit(1);
    }
}

startServer();