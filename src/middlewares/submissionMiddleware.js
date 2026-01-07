import {client} from '../config/redis.js';

export const submissionMiddleware = async(req,res,next) => {
    try {

        const userId = req.user._id;
        const problemId = req.params.problemId;

        const key = `submission:${userId}:${problemId}`;
        const count = await client.get(key);

        if(count){
            return res.status(400).json({message:'You have already submitted this problem,Wait for 10 seconds to submit again'});
        }

        await client.set(key,1,{EX:10,NX:true});
        next();
    } catch (error) {
        return res.status(500).json({message:'Error submitting problem', error:error.message});
    }
}