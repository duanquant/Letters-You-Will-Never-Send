import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import logger from "morgan";

import session from "express-session";
import MongoStore from "connect-mongo";
import 'dotenv/config'

import models from "./config/database.js";
import apiRouter from "./routes/api/api.js";

import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

var app = express();

// --- basic middleware ---
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.set("trust proxy", 1);

// --- sessions ---
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-insecure-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
    }),
    cookie: {
      httpOnly: true,
      secure: false, // make sure to set as true only when using HTTPS in production
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

// --- attach models ---
app.use((req, res, next) => {
    req.models = models
    next()
})

// --- static files + API routes ---
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', apiRouter);

export default app;
