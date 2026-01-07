import express from 'express'
import {userAuthMiddleware} from '../middlewares/userAuthMiddleware.js'

export const problemRouter = express.Router();
import {createProblem,updateProblem,deleteProblem,getAllProblems,getProblemById,solvedAllProblemByUser,submittedProblem} from '../controllers/userProblem.js';

//these 3 lower apis can only hit by admin - he is the only one who can create, update or delete problems
problemRouter.post('/create',userAuthMiddleware,createProblem); //to check if req.user.role == admin in controller
problemRouter.put('/update/:problemId',userAuthMiddleware, updateProblem);
problemRouter.delete('/delete/:problemId',userAuthMiddleware, deleteProblem);


//these 3 lower apis can hit by any authenticated user
problemRouter.get('/getAllProblems',userAuthMiddleware, getAllProblems);
problemRouter.get('/getProblemById/:problemId',userAuthMiddleware, getProblemById);
problemRouter.get('/problemSolvedByUser',userAuthMiddleware,solvedAllProblemByUser);
problemRouter.get('/submittedProblem/:problemId',userAuthMiddleware,submittedProblem);