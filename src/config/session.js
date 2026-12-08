import session from "express-session";
import 'dotenv/config';
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import prisma from '../db/prisma.js'

const sessionConfig = session({
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7*24*60*60*1000
    },
    secret: process.env.SESSION_SECRET,
    store: new PrismaSessionStore(
        prisma,
        {
            checkPeriod: 2 * 60 * 1000,
            dbRecordIdFunction: undefined,
            dbRecordIdIsSessionId: true
        }
    )
});

export default sessionConfig;