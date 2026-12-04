import { prisma } from "../db/prisma.js";
import bcrypt from "bcryptjs";
import passport from "passport";

export function getRegister(req, res) {
    res.render("register", {title: "Register form", errors: [], oldInput: {}});
}

export async function register(req, res, next) {
    const {name, email, password} = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash: hashedPassword
            }
        });

        req.login(user, (err) => {
            if (err) {
                return next(err);
            }

            res.redirect('/home')
        })
    } catch(err) {
        if (err.code === 'P2002') {
            return res.status(409).render('register', {
                title: "Register form",
                errors: [{msg: "Email already taken"}],
                oldInput: req.body
            })
        }

        return next(err)
    }
};


export function loginGet(req, res) {
    const messages = req.session.messages || [];
    req.session.messages = [];

    res.render('login', {
        title: "Login",
        errors: messages.map((message) => ({message})),
        oldInput: {}
    })
}

export function login(req, res, next) {
    passport.authenticate('local', {
        successRedirect: '/home',
        failureRedirect: '/login',
        failureMessage: true
    })(req, res, next) //executing the middleware
}

export function logOut(req, res, next) {
    req.logOut((err) => {
        if (err) {
            return next(err);
        }

        req.session.destroy((err) => {
            if (err) {
                return next(err);
            }

            res.clearCookie("connect.sid");
            res.redirect('/home')
        })
    })
}
