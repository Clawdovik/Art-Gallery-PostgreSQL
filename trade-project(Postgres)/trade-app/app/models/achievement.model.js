module.exports = (sequelize, DataTypes) => {
  const Achievement = sequelize.define("achievement", {
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    conditionType: {
      type: DataTypes.ENUM('BALANCE', 'PICS_COUNT', 'TOTAL_EARNED'), 
      allowNull: false
    },
    conditionValue: {
      type: DataTypes.DECIMAL(20, 2),
      allowNull: false
    },
    icon: {
      type: DataTypes.STRING // Ссылка на иконку или emoji
    }
  });
  return Achievement;
};