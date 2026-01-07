import {getLanguageIdByName,submitBatch,submitToken} from '../utils/problem.utility.js';
import {Problem} from '../models/problem.model.js';

export const createProblem = async(req,res) => {
  if(req.user.role !== 'admin'){
    throw new Error('Access denied. Only admin can create problems.');
  }

  try {
    const {title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution,problemCreator} = req.body;

    for(const {language,completeCode} of referenceSolution){
      console.log('Processing language:', language);
      // {source_code,language_id,stdin,expected_output}
      //first we have to find out the language id from the language name
      const language_id = getLanguageIdByName(language);
      const source_code = completeCode;


      //veroify it later
      const submissions = visibleTestCases.map((testcases) => {
        return {
          source_code,
          language_id,
          stdin:testcases.input,
          expected_output:testcases.output    
        }
      })

      const submitResult = await submitBatch(submissions);
      console.log("submitResult -> ",submitResult); //we get an array of tokens here

      const resultToken = submitResult.map(value=>value.token);

      console.log("resultToken -> ",resultToken);
      const testResult = await submitToken(resultToken);
      console.log("testResult -> ",testResult);

      for(const result of testResult){
        if(result.status.id !==3){
         return res.status(400).json({message:`Reference solution failed for language ${language}. Please check the reference solution.`});
        }
      }
    }

    const userProblem = await Problem.create({...req.body,
       problemCreator: req.user._id
    })

    return res.status(201).json({message:'Problem created successfully', problem:userProblem});
  } catch (error) {
    return res.status(500).json({message: 'Error creating problem', error: error.message}); 
  }
};

export const updateProblem = async(req,res) =>{
  if(req.user.role !== 'admin'){
    throw new Error('Access denied. Only admin can update problems.');
  }
  const id = req.params.problemId;

  if(!id){
    return res.status(400).json({message:'Invalid problem ID'});
  }
  const {title, description, difficulty, tags, visibleTestCases, hiddenTestCases, startCode, referenceSolution,problemCreator} = req.body;


  try {
      const problem = await Problem.findById(id);
      if(!problem){
        return res.status(404).json({message:'Problem not found'});
      }
    
      for(const {language,completeCode} of referenceSolution){
      console.log('Processing language:', language);
      // {source_code,language_id,stdin,expected_output}
      //first we have to find out the language id from the language name
      const language_id = getLanguageIdByName(language);
      const source_code = completeCode;


      //veroify it later
      const submissions = visibleTestCases.map((testcases) => {
        return {
          source_code,
          language_id,
          stdin:testcases.input,
          expected_output:testcases.output    
        }
      })

      const submitResult = await submitBatch(submissions);
      console.log("submitResult -> ",submitResult); //we get an array of tokens here

      const resultToken = submitResult.map(value=>value.token);

      console.log("resultToken -> ",resultToken);
      const testResult = await submitToken(resultToken);
      console.log("testResult -> ",testResult);

      for(const result of testResult){
        if(result.status.id !==3){
         return res.status(400).json({message:`Reference solution failed for language ${language}. Please check the reference solution.`});
        }
      }
    }

    const result = await Problem.findByIdAndUpdate(id,{...req.body},{runValidators:true,new:true});
    return res.status(200).json({message:'Problem updated successfully', problem:result});
  } catch (error) {
    return res.status(500).json({message:'Error updating problem', error:error.message});
  }
}

export const deleteProblem = async(req,res) => {
  const id = req.params.problemId;

  if(!id){
    return res.status(400).json({message:'Invalid problem ID'});
  }

  try {
    const problem = await Problem.findByIdAndDelete(id);
    if(!problem){
      return res.status(404).json({message:'Problem not found'});
    }
    return res.status(200).json({message:'Problem deleted successfully', problem:problem});
  } catch (error) {
    return res.status(500).json({message:'Error deleting problem', error:error.message});
  }
}

export const getProblemById = async(req,res) => {
  const id = req.params.problemId;

  if(!id){
    return res.status(400).json({message:'Invalid problem ID'});
  }

  try {
    const problem = await Problem.findById(id).select('-problemCreator -referenceSolution -hiddenTestCases');
    if(!problem){
      return res.status(404).json({message:'Problem not found'});
    }
    return res.status(200).json({message:'Problem fetched successfully', problem:problem});
  } catch (error) {
    return res.status(500).json({message:'Error fetching problem', error:error.message});
  }
}


//pagination 
//page = 2,limit=10,skip = (page-1)*limit
//await Problem.find().skip(skip).limit(limit)
//filteration: await Problem.find({difficulty:'easy'}).skip(skip).limit(limit)
//Problem.find(difficulty:{$ne:'easy'})
//Problem.find({votes:{$gt:10},tags:{$in:['easy','medium']}})
export const getAllProblems = async(req,res) => {
  try {
    const problems = await Problem.find({}).select('id title difficulty tags');
    console.log("problems -> ",problems);
    if(problems.length === 0){
      return res.status(404).json({message:'No problems found'});
    }
    return res.status(200).json({message:'Problems fetched successfully', problems:problems});
  } catch (error) {
    return res.status(500).json({message:'Error fetching problems', error:error.message});
  }
}

export const solvedAllProblemByUser = async(req,res) => {
  try {
    // const count = await req.user.problemSolved.length;
    // if(count === 0){
    //   return res.status(404).json({message:'No problems found'});
    // }
    // const result = await User.findById(req.user._id).select('problemSolved').populate('problemSolved');
    const result = await User.findById(req.user._id).select('problemSolved').populate({
      path:'problemSolved',
      select:'id title difficulty tags'
    })
    return res.status(200).json({message:'Problems fetched successfully', result:result});
  } catch (error) {
    return res.status(500).json({message:'Error fetching problems', error:error.message});
  }
}

export const submittedProblem = async(req,res) => {
    try {
        const userId = req.user._id;
        const problemId = req.params.problemId;

        if(!userId || !problemId){
            return res.status(400).json({message:'Invalid request parameters'});
        }

        const userSubmission = await Submission.find({userid:userId,problemid:problemId});
        if(!userSubmission){
            return res.status(200).json({message:'No submission found'});
        }
        return res.status(200).json({message:'Submission found', userSubmission:userSubmission});
    } catch (error) {
        return res.status(500).json({message:'Error getting submission', error:error.message});
    }
}

