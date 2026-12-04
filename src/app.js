import express from "express";
import passport from "./config/passport.js";
import sessionConfig from "./config/session.js";


const app = express();

app.set("view engine", "ejs");
app.use(sessionConfig);
app.use(passport.initialize());
app.use(passport.session());

export default app;
