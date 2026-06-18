import express from "express";
import { adminRegister, login, logout, register } from "../controllers/userAuth.js";
import {userMiddleware} from "../middleware/userMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
export const authRouter = express.Router();

// api -> /user/register
authRouter.post("/register", register);

// api -> /user/admin/register , only admin can register another admin thats why used adminMiddleware
authRouter.post("/admin/register",adminMiddleware, adminRegister);

// api -> /user/login , used for both user and admin
authRouter.post('/login',login);
// api -> /user/logout
authRouter.post('/logout',userMiddleware,logout);
// api -> /user/getProfile
// authRouter.get('/getProfile',getProfile);
