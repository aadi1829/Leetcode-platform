import express from 'express';
import {userAuthMiddleware} from '../middlewares/userAuthMiddleware.js';
import {submitProblem,runCode} from '../controllers/uesrSubmission.js';

export const submissionRouter = express.Router();

// i need to add the rate Limit middleware here,jb bhi user koi solution submit kre, toh jb wo next submission kre,toh prevoius submission and next submission ke beech 10second ka gap hona chahiye
// it will be implemented using redis

submissionRouter.post('/submit/:problemId',userAuthMiddleware,submitProblem);
submissionRouter.post('/run/:problemId',userAuthMiddleware,runCode);