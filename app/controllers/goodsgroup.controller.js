// app/controllers/goodsgroup.controller.js
const db = require("../models");
const GoodsGroup = db.goodsGroup;
const Op = db.Sequelize.Op;

// Create (Метод из ЛР) [cite: 18-65]
exports.create = (req, res) => {
  // Валидация
  if (!req.body.name) { // В ЛР [cite: 26] используется 'title', но модель 'name'
    res.status(400).send({
      message: "Название (name) не может быть пустым!"
    });
    return;
  }

  // Создание
  const goodsGroup = {
    name: req.body.name,
    description: req.body.description,
    baseGoodsGroup: req.body.baseGoodsGroup
  };

  // Сохранение
  GoodsGroup.create(goodsGroup)
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message: err.message || "Ошибка при создании GoodsGroup."
      });
    });
};

// Retrieve all
exports.findAll = (req, res) => {
  GoodsGroup.findAll()
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message: err.message || "Ошибка при получении списка GoodsGroup."
      });
    });
};

// Find one by id
exports.findOne = (req, res) => {
  const id = req.params.id;

  GoodsGroup.findByPk(id)
    .then(data => {
      if (data) {
        res.send(data);
      } else {
        res.status(404).send({
          message: `GoodsGroup с id=${id} не найдена.`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Ошибка при получении GoodsGroup с id=" + id
      });
    });
};

// Update
exports.update = (req, res) => {
  const id = req.params.id;

  GoodsGroup.update(req.body, {
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "GoodsGroup успешно обновлена."
        });
      } else {
        res.send({
          message: `Невозможно обновить GoodsGroup с id=${id}. Возможно, она не найдена.`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Ошибка при обновлении GoodsGroup с id=" + id
      });
    });
};

// Delete
exports.delete = (req, res) => {
  const id = req.params.id;

  GoodsGroup.destroy({
    where: { id: id }
  })
    .then(num => {
      if (num == 1) {
        res.send({
          message: "GoodsGroup успешно удалена."
        });
      } else {
        res.send({
          message: `Невозможно удалить GoodsGroup с id=${id}. Возможно, она не найдена.`
        });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Ошибка при удалении GoodsGroup с id=" + id
      });
    });
};

// Delete all
exports.deleteAll = (req, res) => {
  GoodsGroup.destroy({
    where: {},
    truncate: false
  })
    .then(nums => {
      res.send({ message: `${nums} GoodsGroup были успешно удалены.` });
    })
    .catch(err => {
      res.status(500).send({
        message: err.message || "Ошибка при удалении всех GoodsGroup."
      });
    });
};