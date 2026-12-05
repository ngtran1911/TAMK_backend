// 1. setup
require("dotenv").config(); // must be first: db.js reads process.env

const express = require("express");
const morgan = require("morgan");
const pool = require("./config/db");
const movieRouter = require("./routes/movies");
const authRouter = require("./routes/auth");
const { notFoundHandler } = require("./middleware/notFoundHandler");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use("/auth", authRouter);
app.use("/movies", movieRouter);

// ---------- routes ----------

// Health check: proves Express can run SQL
app.get("/health/database", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW() AS database_time");
    res.json({
      status: "ok",
      databaseTime: result.rows[0].database_time,
    });
  } catch (error) {
    next(error);
  }
});

// movie routes

// unknown route → 404
app.use(notFoundHandler);

// 5.7 database and other errors arrive here through next(error)
app.use(errorHandler);

// start the server (port from .env)
app.listen(process.env.PORT, () => {
  console.log(`Server is running on http://localhost:${process.env.PORT}`);
});
