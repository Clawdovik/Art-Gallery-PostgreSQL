// app/models/transaction.model.js
module.exports = (sequelize, DataTypes) => {
  const Transaction = sequelize.define("transaction", {
    type: {
      type: DataTypes.ENUM('PURCHASE', 'HARVEST'), // Тип: Покупка или Сбор дохода
      allowNull: false
    },
    amount: {
      type: DataTypes.DECIMAL(20, 2),
      allowNull: false
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    pictureId: {
      type: DataTypes.INTEGER,
      allowNull: true // Для сбора дохода со всех картин может быть null
    }
  });
  return Transaction;
};