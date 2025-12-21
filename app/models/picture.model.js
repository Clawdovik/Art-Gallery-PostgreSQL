// app/models/picture.model.js
'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Picture extends Model {
    static associate(models) {
      // Картина принадлежит художнику
      Picture.belongsTo(models.Artist, { foreignKey: 'artistId' });
      // --- НОВАЯ СВЯЗЬ: Картина принадлежит пользователю (владельцу) ---
      Picture.belongsTo(models.User, { foreignKey: 'userId', as: 'owner' });
    }
  }
  
  Picture.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    artist: {
      type: DataTypes.STRING,
      allowNull: false
    },
    artistId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'artists',
        key: 'id'
      }
    },
    // --- НОВОЕ ПОЛЕ: ID пользователя-владельца ---
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Временно true для простоты alter: true, в идеале false
      references: {
        model: 'users',
        key: 'id'
      }
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    style: {
      type: DataTypes.STRING,
      allowNull: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    size: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Picture',
    tableName: 'pictures'
  });
  
  return Picture;
};