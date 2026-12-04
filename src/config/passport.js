import localStrategy from "../strategies/local.strategy";
import passport, { serializeUser } from "passport";
import { prisma } from "../db/prisma.js";

passport.use(localStrategy);
passport.serializeUser((user, done) => {
    return done(user.id);
});
passport.deserializeUser(async (id, done) => {
    try {
        const user = await prisma.user.findUnique({
            where: {id}
        })

        return done(null, user || false); //false means session refers to a deleted user
    } catch(err) {
        return done(err);
    }
});

export default passport;