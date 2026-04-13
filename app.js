require("dotenv").config(); // 👈 DOIT ÊTRE EN PREMIER

const express = require("express");
const sequelize = require("./config/database");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

sequelize.sync().then(() => {
  console.log("Database synced");
  app.listen(3000, () =>
    console.log("Server running on port 3000")
  );
});