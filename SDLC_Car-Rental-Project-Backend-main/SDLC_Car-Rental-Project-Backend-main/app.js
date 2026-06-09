require("dotenv").config();
require("./app/utils/mongooseProxy");
const express = require("express");
const path = require("path");
const morgan = require("morgan");
const helmet = require("helmet");
const session = require("express-session");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const corsOptions = require("./app/utils/corsOrigin");
const connectDB = require("./app/config/dbConfig");
const swaggerSpec = require("./app/config/swaggerConfig");

const app = express();

// ─── Database ─────────────────────────────────────────────────────────────────
const dbReady = process.env.NODE_ENV === "test" ? Promise.resolve() : connectDB();

// ─── View Engine ──────────────────────────────────────────────────────────────
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ─── Static Files ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors(corsOptions));

// ─── Logger ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// ─── Security ─────────────────────────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: false,
    xDownloadOptions: false,
  })
);

// ─── Session (for admin panel) ────────────────────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || "carrentalsecret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 8 }, // 8 hours
  })
);

// ─── Swagger Docs ─────────────────────────────────────────────────────────────
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "Car Rental API Docs",
    customCss: `
      .swagger-ui .topbar { background: linear-gradient(135deg, #1a1a2e, #16213e); }
      .swagger-ui .topbar-wrapper .link { display: none; }
      .swagger-ui .topbar-wrapper::before { content: '🚗 Car Rental System API'; color: #e94560; font-size: 20px; font-weight: bold; }
    `,
    swaggerOptions: { persistAuthorization: true },
  })
);

// API Routes
app.use("/api/v1", require("./app/routes/index"));

// Admin Panel (SSR) 
app.use("/admin-panel", require("./app/routes/adminPanelRoutes"));

// Root Redirect 
app.get("/", (req, res) => {
  res.redirect("/admin-panel/login");
});

// 404 Handler 
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || "Internal server error" });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 4009;
  dbReady
    .then(() => {
      app.listen(PORT, () => {
        console.log(`🚗 Car Rental Server → http://localhost:${PORT}`);
        console.log(`📚 API Docs         → http://localhost:${PORT}/api-docs`);
        console.log(`🛡️  Admin Panel      → http://localhost:${PORT}/admin-panel/login`);
      });
    })
    .catch((err) => {
      console.error("Failed to initialize database:", err);
      process.exit(1);
    });
}

module.exports = app;
module.exports.dbReady = dbReady;
