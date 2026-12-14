import express from "express";
import passport from "./config/passport.js";
import sessionConfig from "./config/session.js";
import authRoutes from "./routes/auth.routes.js";
import folderRoutes from "./routes/folder.routes.js";
import fileRoutes from "./routes/file.routes.js";
import methodOverride from "method-override";
import path from "node:path";

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(import.meta.dirname, "../public")));
app.use("/uploads", express.static(path.join(import.meta.dirname, "../uploads")));
app.set("views", path.join(import.meta.dirname, "views"));
app.set("view engine", "ejs");
app.use(sessionConfig);
app.use(passport.initialize());
app.use(passport.session());
app.use(authRoutes);
app.use(folderRoutes);
app.use(fileRoutes);

app.get("/health", (req, res) => res.status(200).send("ok"));

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  return res.status(error.status || 500).send("Something went wrong. Please try again.");
});

app.get("/", (req, res) => {
  res.redirect(req.isAuthenticated() ? "/home" : "/login");
});

export default app;
