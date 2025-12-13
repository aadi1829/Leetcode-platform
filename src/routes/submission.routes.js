import express from 'express';
import {userAuthMiddleware} from '../middlewares/userAuthMiddleware.js';
import {submitProblem,runCode} from '../controllers/uesrSubmission.js';

export const submissionRouter = express.Router();

submissionRouter.post('/submit/:problemId',userAuthMiddleware,submitProblem);
submissionRouter.post('/run/:problemId',userAuthMiddleware,runCode);