import {User} from '../models/user.model.js';
import {validate} from '../utils/validator.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { client } from '../config/redis.js';
import { Submission } from '../models/submission.model.js';

//from this route,always user is registered , not Admin
export const register = async(req,res) => {
  try {
    validate(req.body);
    const {firstName,emailID,password} = req.body;
    //to check whether the user already exists
    // const ans = await User.exists({emailID});
    req.body.password = await bcrypt.hash(password,10);
    req.body.role = 'user';
    const user = await User.create(req.body); //ye line auto handle krdega unique email wali cheez ko, qki mongoose schema me unique:true diya hua hai
    const token = jwt.sign({_id:user._id,emailID:emailID,role:'user'},process.env.JWT_SECRET_KEY,{expiresIn:'1h'});
    const options = {
      httpOnly:true,
      maxAge:60*60*1000 //1 hour // in milliseconds
    }
    res.cookie('token', token, options);

    res.status(201).json({
      message:"User registered successfully",
      token:token,
      user:{
        firstName:user.firstName,
        emailID:user.emailID,
        _id:user._id
      }
    })
  } catch (error) {
    res.status(400).json({
      message:error.message
    });
  }
}

export const login = async(req,res) => {
  try {
    const {emailID,password} = req.body;

    if(!emailID || !password){
      throw new Error('Invalid credentials');
    }

    const user = await User.findOne({emailID});

    if(!user){
      throw new Error('User not found');
    }
    const isPasswordValid = await bcrypt.compare(password,user.password);
    if(!isPasswordValid){
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({_id:user._id,emailID:emailID,role:user.role},process.env.JWT_SECRET_KEY,{expiresIn:'1h'});
    const options = {
      httpOnly:true,
      maxAge:60*60*1000 
    }
    res.cookie('token', token, options);

    res.status(200).json({
      message:"User logged in successfully",
      token:token,
    })
  } catch (error) {
    res.status(401).json({
      message:"error occured while login "+error.message
    });
  }
}

export const logout = async(req,res) => {
  try {
      //step1: Get the token from cookies
      const {token} = req.cookies;
      //step2: Decode the token to get its expiry time
      const payload = jwt.decode(token);
      //step3: Add the token to Redis blacklist
      await client.set(`token:${token}`, 'blacklisted');
      await client.expireAt(`token:${token}`, payload.exp); //1 jan 1970 se leke payload.exp tak ka seconds ka difference dega

      //step4: Clear the cookie from client side
      res.cookie('token',null,{expires:new Date(Date.now())});

      res.status(200).json({
        message:"User logged out successfully"
      });
  } catch (error) {
    res.status(503).json({
      message:"Error occured while logout "+error.message
  })
}
}

export const getProfile = async(req,res) => {
  try {
    return res.status(200).json({
      user:req.user
    });
  } catch (error) {
    return res.status(500).json({
      message:"Error occured while fetching profile "+error.message
    });
  }
}

//this route is only for admin registration, and Admin can register by Another Admin only
export const adminRegister = async(req,res) => {
  try {
    if(req.user.role !== 'admin'){
      throw new Error('Access denied. Only admins can register new admins.');
    }
    validate(req.body);
    const {firstName,emailID,password} = req.body;
    //to check whether the user already exists
    // const ans = await User.exists({emailID});
    req.body.password = await bcrypt.hash(password,10);
    // req.body.role = 'admin';
    const user = await User.create(req.body); //ye line auto handle krdega unique email wali cheez ko, qki mongoose schema me unique:true diya hua hai
    const token = jwt.sign({_id:user._id,emailID:emailID,role:user.role},process.env.JWT_SECRET_KEY,{expiresIn:'1h'});
    const options = {
      httpOnly:true,
      maxAge:60*60*1000 //1 hour // in milliseconds
    }
    res.cookie('token', token, options);

    res.status(201).json({
      message:"User registered successfully",
      user:{
        firstName:user.firstName,
        emailID:user.emailID,
        _id:user._id
      }
    })
  } catch (error) {
    res.status(400).json({
      message:error.message
    });
  } 
}

export const deleteProfile = async(req,res) => {
  try {
    const user = await User.findByIdAndDelete(req.user._id);

    // await Submission.deleteMany({userid:user._id});

    res.status(200).json({
      success:true,
      message:"User deleted successfully"
    })
  } catch (error) {
    res.status(500).json({
      success:false,
      message:"Error occured while deleting user "+error.message
    })
  }
}