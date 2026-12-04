import { body } from "express-validator";
import { prisma } from "../db/prisma.js";

export const registerRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name can't be empty")
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be 2–50 characters"),

    body('email')
        .trim()
        .notEmpty()
        .withMessage("Email can't be empty")
        .normalizeEmail()
        .isEmail()
        .withMessage("Please provide a valid email")
        .bail()
        .custom (async (email) => {
            const user = await prisma.user.findUnique({
                where: {email}
            })
            if (user) {
                throw new Error ("That email is already registered")
            }
            return true;
        }),
    body('password')
        .notEmpty()
        .withMessage("Please provide a password")
        .isLength({min: 8, max: 72})
        .withMessage("Password has to be at least 8 characters"),

    body('confirmPassword')
        .custom((value, {req}) => {
            if (value !== req.body.password) {
                throw new Error ("Passwords must match")
            }

            return true;
        })
];


export const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Enter a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required'),
];