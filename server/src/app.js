const express = require("express");
const cors = require("cors");
const path = require("path");
const apiRoutes = require("./routes/api");

function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use("/api", apiRoutes);

  const clientDist = path.join(__dirname, "..", "..", "client", "dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(path.join(clientDist, "index.html"), (err) => {
      if (err) next(err);
    });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Internal server error." });
  });

  return app;
}

module.exports = createApp;
