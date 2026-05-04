// app/models/references.model.js
module.exports = (db) => {
  console.log("🔗 Настройка связей между моделями...");
  
  console.log("📋 Проверка моделей:");
  console.log("   - db.artist:", !!db.artist);
  console.log("   - db.picture:", !!db.picture);
  console.log("   - db.exhibition:", !!db.exhibition);
  console.log("   - db.exhibitionPicture:", !!db.exhibitionPicture);
  console.log("   - db.user:", !!db.user);
  console.log("   - db.transaction:", !!db.transaction);
  console.log("   - db.achievement:", !!db.achievement); // Добавлена проверка

  // Связи Artist <-> Picture
  if (db.artist && db.picture) {
    console.log("✅ Настраиваем связь Artist <-> Picture");
    try {
      db.artist.hasMany(db.picture, { 
        foreignKey: 'artistId',
        as: 'pictures'
      });
      db.picture.belongsTo(db.artist, { 
        foreignKey: 'artistId',
        as: 'artist'
      });
      console.log("✅ Связь Artist-Picture установлена");
    } catch (error) {
      console.log("❌ Ошибка при установке связи Artist-Picture:", error.message);
    }
  }

  // Связи User <-> Picture
  if (db.user && db.picture) {
    console.log("✅ Настраиваем связь User <-> Picture");
    try {
      db.user.hasMany(db.picture, { 
        foreignKey: 'userId', 
        as: 'pictures' 
      });
      db.picture.belongsTo(db.user, { 
        foreignKey: 'userId', 
        as: 'owner' 
      });
      console.log("✅ Связь User-Picture установлена");
    } catch (error) {
      console.log("❌ Ошибка при установке связи User-Picture:", error.message);
    }
  }

  // Связи User <-> Transaction
  if (db.user && db.transaction) {
    console.log("✅ Настраиваем связь User <-> Transaction");
    try {
      db.user.hasMany(db.transaction, { 
        foreignKey: 'userId',
        as: 'transactions'
      });
      db.transaction.belongsTo(db.user, { 
        foreignKey: 'userId',
        as: 'user'
      });
      console.log("✅ Связь User-Transaction установлена");
    } catch (error) {
      console.log("❌ Ошибка при установке связи User-Transaction:", error.message);
    }
  }

  // Связи Picture <-> Transaction
  if (db.picture && db.transaction) {
    console.log("✅ Настраиваем связь Picture <-> Transaction");
    try {
      db.picture.hasMany(db.transaction, { 
        foreignKey: 'pictureId',
        as: 'transactions'
      });
      db.transaction.belongsTo(db.picture, { 
        foreignKey: 'pictureId',
        as: 'picture'
      });
      console.log("✅ Связь Picture-Transaction установлена");
    } catch (error) {
      console.log("❌ Ошибка при установке связи Picture-Transaction:", error.message);
    }
  }

  // Связи Exhibition <-> Picture
  if (db.exhibition && db.picture && db.exhibitionPicture) {
    console.log("✅ Настраиваем связи Exhibition <-> Picture");
    try {
      db.exhibition.belongsToMany(db.picture, {
        through: db.exhibitionPicture,
        foreignKey: 'exhibitionId',
        otherKey: 'pictureId',
        as: 'pictures'
      });
      
      db.picture.belongsToMany(db.exhibition, {
        through: db.exhibitionPicture,
        foreignKey: 'pictureId',
        otherKey: 'exhibitionId',
        as: 'exhibitions'
      });
      
      console.log("✅ Связи Exhibition-Picture установлены");
    } catch (error) {
      console.log("❌ Ошибка при установке связей Exhibition-Picture:", error.message);
    }
  }

  // Связи User <-> Achievement (Many-to-Many)
  if (db.user && db.achievement) {
    console.log("✅ Настраиваем связь User <-> Achievement");
    try {
      db.user.belongsToMany(db.achievement, { 
        through: "user_achievements",
        foreignKey: 'userId',
        otherKey: 'achievementId',
        as: 'achievements'
      });
      
      db.achievement.belongsToMany(db.user, { 
        through: "user_achievements",
        foreignKey: 'achievementId',
        otherKey: 'userId',
        as: 'users'
      });
      
      console.log("✅ Связь User-Achievement установлена");
    } catch (error) {
      console.log("❌ Ошибка при установке связи User-Achievement:", error.message);
    }
  }

  console.log("🔗 Настройка связей завершена");
};