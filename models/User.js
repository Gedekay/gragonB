const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define("User", {
  role: {
    type: DataTypes.ENUM("admin", "chauffeur", "client"),
    allowNull: false
  },

  username: {
    type: DataTypes.STRING,
    allowNull: true
  },

  password: {
    type: DataTypes.STRING,
    allowNull: true
  },

  fullname: {
    type: DataTypes.STRING,
    allowNull: true
  },

  tel: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },

  otp: {
    type: DataTypes.STRING,
    allowNull: true
  },

  otpExpires: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

module.exports = User;