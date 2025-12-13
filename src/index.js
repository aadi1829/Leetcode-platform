import express from 'express'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import {main} from './config/db.js'
import {client} from './config/redis.js'
import {authRouter} from './routes/userAuth.routes.js'
import {problemRouter} from './routes/problem.routes.js'
import {submissionRouter} from './routes/submission.routes.js'

dotenv.config();
const app = express();

app.use(express.json());
app.use(cookieParser());

app.get('/healthCheck',(req,res) => {
  res.status(200).json({
    message:"OK"
  })
})

app.use('/auth', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submissionRouter);
const initializeConnection = async() => {
  await Promise.all([main(),client.connect()]);
  console.log("connected to all DBs Successfully");

  app.listen(process.env.PORT,()=>{
    console.log(`App is running on http://localhost:${process.env.PORT}`);
  })  
}

// main().then(async()=>{
//     app.listen(process.env.PORT,()=>{
//     console.log(`App is running on http://localhost:${process.env.PORT}`);
//   })
// }).catch((err)=>{
//   console.log("Error in DB connection", err);
// })

initializeConnection().catch((err)=>{
  console.log("Error in DB connections ", err);
});
