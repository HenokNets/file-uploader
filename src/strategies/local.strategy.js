import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcryptjs";
import prisma from '../db/prisma.js'

const localStrategy = new LocalStrategy({usernameField: 'email'}, async (email, password, done) => {
    try {
        const user = await prisma.user.findUnique({
            where: {email}
        });

        if (!user) {
            return done(null, false, {msg: "Invalid credentials"});
        };

        const matched = await bcrypt.compare(password, user.passwordHash);

        if (!matched) {
            return done(null, false, {msg: "Invalid credentials"});
        }

        return done(null, user)

    } catch(err) {
        return done(err);
    }
});

export default localStrategy;