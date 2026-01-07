import express from 'express'
import { register, login, logout, getProfile, adminRegister,deleteProfile} from '../controllers/userAuthentication.js';
import { userAuthMiddleware } from '../middlewares/userAuthMiddleware.js';

export const authRouter = express.Router();

//register
authRouter.post('/register', register)
//login
authRouter.post('/login', login)
//logout
authRouter.post('/logout', userAuthMiddleware,logout)
//getProfile
authRouter.get('/getProfile',userAuthMiddleware, getProfile)
//admin register
authRouter.post('/admin/register',userAuthMiddleware, adminRegister);
//delete Profiile
authRouter.delete('/deleteProfile',userAuthMiddleware, deleteProfile)

