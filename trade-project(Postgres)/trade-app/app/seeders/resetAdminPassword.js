/**
 * Одноразово сбрасывает пароль пользователя Admin на 111111.
 * Запуск из каталога trade-app: npm run reset-admin
 */
require('dotenv').config();
const db = require('../models');

async function main() {
    await db.sequelize.authenticate();
    const admin = await db.user.scope('withPassword').findOne({ where: { username: 'Admin' } });
    if (!admin) {
        console.error('Пользователь с логином Admin не найден в базе.');
        process.exit(1);
    }
    admin.password = '111111';
    await admin.save();
    console.log('Готово: логин Admin, пароль 111111');
    await db.sequelize.close();
    process.exit(0);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
