import express from "express";
import { getAllUsers, SignIn, SignUp } from "../controllers/user.controller.js";
import { authenticate } from "../middleware/authenticate.js";

const userRouter = express.Router();

// Auth routes
userRouter.post("/signup", SignUp);
userRouter.post("/login", SignIn);
userRouter.get("/all",authenticate, getAllUsers);

export default userRouter;
