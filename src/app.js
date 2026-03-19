const express = require("express");
const helmet = require("helmet");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth.routes");
const notesRoutes = require("./routes/notes.routes");
const { globalLimiter } = require("./middlewares/rateLimiter.middleware");
const errorHandler = require("./middlewares/errorHandler.middleware");

dotenv.config();

const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));
app.use(globalLimiter);

app.use("/auth", authRoutes);
app.use("/notes", notesRoutes);

app.get("/", (req, res) => {
  res.json({ message: "SecureNotes API está online!" });
});

app.use(errorHandler);

module.exports = app;
