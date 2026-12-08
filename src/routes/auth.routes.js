import { Router } from "express";
import { getRegister, login, loginGet, logOut, register } from "../controllers/auth.controller.js";
import { validateLogin, validateRegister } from "../middleware/validate.js";
import { loginRules, registerRules } from "../validators/auth.validator.js";

const router = Router();

router.get('/login', loginGet);
router.get('/register', getRegister);
router.post('/login', loginRules, validateLogin, login); //validate(view)
router.post('/register', registerRules, validateRegister, register);
router.post('/logout', logOut)

export default router;