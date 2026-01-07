import mongoose from 'mongoose';
// import { Submission } from './submission.model';
// import {Problem} from './problem.model.js';

const userSchema = new mongoose.Schema({
  firstName:{
    type:String,
    required:true,
    minLength:3,
    maxLength:20
  },
  lastName:{
    type:String,
  },
  emailID:{
    type:String,
    required:true,
    unique:true,
    trim:true,
    lowercase:true,
    immutable:true
  },
  age:{
    type:Number,
    min:6,
    max:80
  },
  role:{
    type:String,
    enum:['user','admin'],
    default:'user'
  },
  problemSolved:{
    type:[{
      type:mongoose.Schema.Types.ObjectId,
      ref:'Problem'
    }],
    unique:true
  },
  password:{
    type:String,
    required:true,
    minLength:8
  }
},{timestamps:true});

userSchema.post('findOneAndDelete', async(userInfo)=>{
  if(userInfo){
    await mongoose.model('Submission').deleteMany({userid:userInfo._id});
  }
})

export const User = mongoose.model('User', userSchema);