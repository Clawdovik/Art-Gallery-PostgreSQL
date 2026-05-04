const path = require('path');
const db = require('../models');
const pkg = require(path.join(__dirname, '..', '..', 'package.json'));

module.exports = (app) => {
    app.get('/api/health', async (req, res) => {
        try {
            await db.sequelize.authenticate();
            res.json({
                ok: true,
                database: true,
                version: pkg.version,
                uptimeSeconds: Math.round(process.uptime())
            });
        } catch (err) {
            res.status(503).json({
                ok: false,
                database: false,
                version: pkg.version,
                error: err.message
            });
        }
    });
};
