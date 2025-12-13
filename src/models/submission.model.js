import mongoose from "mongoose";

export const submissionSchema = new mongoose.Schema({
    //userid,problemid,code,language,status,runtime,memory,errorMessage,testCasesPassed,testCasesTotal
    userid:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    problemid:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Problem',
        required:true
    },
    code:{
        type:String,
        required:true
    },
    language:{
        type:String,
        enum:['javascript','java','cpp'],
        required:true
    },
    status:{
        type:String,
        enum:['pending','accepted','wrong','error'],
        default:'pending'
    },
    runtime:{
        type:Number, //milliseconds
        default:0
    },
    memory:{
        type:Number,
        default:0
    },
    errorMessage:{
        type:String,
        default:''
    },
    testCasesPassed:{
        type:Number,
    },
    testCasesTotal:{
        type:Number,
    }
},{timestamps:true})

export const Submission = mongoose.model('Submission', submissionSchema);