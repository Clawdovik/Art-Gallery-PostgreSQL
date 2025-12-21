// app/middleware/auth.middleware.js

/**
 * Мидлвар: Проверяет, вошел ли пользователь в систему (наличие req.session.userId).
 */
function ensureAuthenticated(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    // 401 Unauthorized
    return res.status(401).json({
        error: "Требуется аутентификация.",
        message: "Пожалуйста, войдите в систему, чтобы продолжить."
    });
}

/**
 * Мидлвар: Проверяет, является ли пользователь администратором.
 */
function ensureAdmin(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            error: "Требуется аутентификация.",
            message: "Пожалуйста, войдите в систему, чтобы продолжить."
        });
    }

    if (req.session.role === 'admin') {
        return next();
    }
    
    // 403 Forbidden
    return res.status(403).json({
        error: "Недостаточно прав.",
        message: "Доступ разрешен только администраторам."
    });
}

/**
 * Мидлвар-фабрика: Проверяет, является ли пользователь владельцем ресурса ИЛИ администратором.
 */
function isOwnerOrAdmin(Model, modelName, ownerField) {
    return async (req, res, next) => {
        const resourceId = req.params.id;
        const currentUserId = req.session.userId;
        const currentUserRole = req.session.role;

        // 1. Проверка на администратора
        if (currentUserRole === 'admin') {
            return next();
        }

        try {
            // 2. Поиск ресурса
            const resource = await Model.findByPk(resourceId);

            if (!resource) {
                // 404 Not Found
                return res.status(404).json({
                    error: "Ресурс не найден.",
                    message: `${modelName} с ID ${resourceId} не существует.`
                });
            }

            // 3. Проверка на владельца
            const ownerId = resource[ownerField];
            
            if (ownerId === currentUserId) {
                return next();
            }

            // 4. Если не админ и не владелец
            // 403 Forbidden
            return res.status(403).json({
                error: "Недостаточно прав.",
                message: `Вы не являетесь владельцем этого ${modelName.toLowerCase()} и не являетесь администратором.`
            });

        } catch (error) {
            console.error(`Ошибка при проверке прав доступа для ${modelName}:`, error);
            return res.status(500).json({
                error: "Внутренняя ошибка сервера",
                message: "Не удалось проверить права доступа к ресурсу."
            });
        }
    };
}

module.exports = {
    ensureAuthenticated,
    ensureAdmin,
    isOwnerOrAdmin
};