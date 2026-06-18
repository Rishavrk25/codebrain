import { redisClient } from "../config/redis.js";
import User from "../models/user.js";
import {validate} from "../utils/validator.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const register = async (req,res) =>{
  try{
    validate(req.body);
    const {firstName,emailId,password} = req.body;

    req.body.password = await bcrypt.hash(password, 10); 
    // bcrypt.hash() = encrypts the password
    // 10 = salt rounds (security strength)
    // The hash is one-way — you can't decrypt it back to the original password 
    // During login, you compare the hashed password with the user's input using bcrypt.compare()

    req.body.role = 'user';

    const user = await User.create(req.body);
    
    // Combining JWT + Cookie — generating a JWT and storing it in a cookie so it auto-transmits with every request.
    const token = jwt.sign({_id: user._id, emailId: emailId, role:'user'}, process.env.JWT_KEY, {expiresIn:60*60});
    res.cookie('token',token,{maxAge:60*60*1000});

    res.status(201).send({ message: 'User registered successfully'});
  }
  catch(err){
    res.status(400).send({ error: err.message });
  }
}

export const login = async(req,res) =>{
  try{
    const {emailId, password} = req.body;
    if(!emailId){
      throw new Error('Email is required');
    }
    if(!password){
      throw new Error('Password is required');
    }

    const user = await User.findOne({ emailId });
    if(!user){
      throw new Error('User not found');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({_id: user._id, emailId: emailId, role: user.role}, process.env.JWT_KEY, {expiresIn:60*60});
    res.cookie('token',token,{maxAge:60*60*1000});

    res.status(200).send({ message: 'Login successful' });
  }
  catch(err){
    res.status(400).send({ error: err.message });
  }
}

export const logout = async(req,res) =>{
  try{
    const {token} = req.cookies;
    const payload = jwt.decode(token);

    await redisClient.set(`token: ${token}`, 'blocked');
    await redisClient.expireAt(`token: ${token}`, payload.exp);
    
    res.clearCookie('token');
    res.status(200).send({ message: 'Logout successful' });
  }
  catch(err){
    res.status(400).send({ error: err.message });
  }
}

export const adminRegister = async (req,res) =>{
  try{
    validate(req.body);
    const {firstName,emailId,password} = req.body;

    req.body.password = await bcrypt.hash(password, 10); 

    const user = await User.create(req.body);
    
    const token = jwt.sign({_id: user._id, emailId: emailId, role: user.role}, process.env.JWT_KEY, {expiresIn:60*60});
    res.cookie('token',token,{maxAge:60*60*1000});

    res.status(201).send({ message: 'Admin registered successfully'});
  }
  catch(err){
    res.status(400).send({ error: err.message });
  }
}