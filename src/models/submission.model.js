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

//ek schema ke multiple index table ho skte hai
//_id:ye bydefault index hota hai,iska apna ek index table hoga
//{userId.problemId} ab inka bhi ek index table bna hoga
//agr mera 10gb ka data hai,toh usme se 1gb ka data index ka ho skta hai, isliye hm jyada index table nhi bnate hai kisi bhi particular dataType ki qki memory bhi bhut jyada required hoti hai 
//userId:1 means data ko ascending order mai sort krdiya, if it is -1 then descending order (in b+ tree)
//agr mai koi query likhta hu {userId,problemId},toh wo efficiently run hogi index table ka use krke
//same agr muje kisi particular user ke sare submission chahiye,toh wo query bhi efficiently run hogi index table ka use krke,qki userId sorted form mai arranged hogi (b+ tree ka use krke)
submissionSchema.index({userid:1,problemid:1})//compound index bna diya

export const Submission = mongoose.model('Submission', submissionSchema);