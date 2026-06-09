const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:4009",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "https://your-production-domain.com",
];

const corsOptions = {
  origin: function (origin, callback) {
    console.log("CORS Request Origin:", origin);
    if (!origin || origin === "null" || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

module.exports = corsOptions;
