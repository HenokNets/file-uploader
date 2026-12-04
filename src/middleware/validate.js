import { validationResult } from "express-validator";

export function validateRegister(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render("register", {
      title: "Register form",
      errors: errors.array(),
      oldInput: req.body,
    });
  }
  return next();
}

export function validateLogin(req, res, next) {
  const errors = validationResult(req);
  const username = req.body.username;

  if (!errors.isEmpty()) {
    return res
      .status(422)
      .render("login", {
        title: "Login",
        errors: errors.array(),
        oldInput: { username },
      });
  }

  return next();
}
