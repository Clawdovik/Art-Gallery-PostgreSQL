// app/routes/debug.routes.js
module.exports = app => {
    const db = require("../models");
    const router = require("express").Router();

    router.get("/db-check", async (req, res) => {
        try {
            const achievementsCount = await db.achievement.count();
            const usersCount = await db.user.count();
            const sampleAchievement = await db.achievement.findOne();

            res.json({
                status: "OK",
                database: {
                    achievementsInDb: achievementsCount,
                    usersInDb: usersCount,
                    hasData: achievementsCount > 0,
                    example: sampleAchievement
                },
                session: {
                    userId: req.session.userId,
                    role: req.session.role
                }
            });
        } catch (err) {
            res.status(500).json({ status: "ERROR", message: err.message });
        }
    });

    app.use('/api/debug', router);
};