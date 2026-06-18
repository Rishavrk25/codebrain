
import jwt from 'jsonwebtoken'

import { redisClient } from '../config/redis.js';
import User from '../models/user.js';

export const userMiddleware = async(req,res,next) => {
  try{
    const {token} = req.cookies;
    if (!token) {
      return res.status(401).json({ message: "Token not found" });
    }
    const payload = jwt.verify(token, process.env.JWT_KEY);
    const {_id} = payload;
    if (!_id) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const result = await User.findById(_id);

    if (!result) {
      return res.status(401).json({ message: "User not found" });
    }

    // redis check
    const IsBlocked = await redisClient.exists(`token:  ${token}`);
    if(IsBlocked){
      return res.status(401).json({ message: "Token is blocked" });
    }
    req.result = result;
    next();
  }
  catch(err){
    res.send("Error:  "+ err.message);
  }
  
};

export default userMiddleware