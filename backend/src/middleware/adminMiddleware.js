import jwt from 'jsonwebtoken'
import { redisClient } from '../config/redis.js';
import User from '../models/user.js';

export const adminMiddleware = async(req,res,next) => {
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
    if(payload.role !== 'admin'){
      return res.status(403).json({ message: "Access denied. Admin privileges required." });
    }

    const result = await User.findById(_id);

    if (!result) {
      return res.status(401).json({ message: "Admin not found" });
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
}

export default adminMiddleware