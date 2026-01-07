import {Problem} from '../models/problem.model.js';
import {Submission} from '../models/submission.model.js';
import {getLanguageIdByName,submitBatch,submitToken} from '../utils/problem.utility.js';

export const submitProblem = async(req,res) => {
    try {
        const userid = req.user._id;
        const problemid = req.params.problemId;
        const {code,language} = req.body;

        if(!userid || !problemid || !code || !language){
            return res.status(400).json({message:'Invalid request parameters'});
        }

        const problem = await Problem.findById(problemid);
        if(!problem){
            return res.status(404).json({message:'Problem not found'});
        }
        //mai phle apna code db mai save krunga
        const submissionResult = await Submission.create({
            code,
            language,
            problemid,
            userid,
            status:'pending',
            testCasesTotal:problem.hiddenTestCases.length
        })

        //now submit code to judgeO
        const languageId = getLanguageIdByName(language);

        const submissions = problem.hiddenTestCases.map((testcases) => {
        return {
            source_code:code,
            language_id:languageId,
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

        //now update the submit result
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let errorMessage = '';
        let status = 'accepted';

        for(const result of testResult){
            if(result.status.id === 3){
                testCasesPassed++;
                runtime += parseFloat(result.time);
                memory = Math.max(memory,result.memory);    
            }
            else{
                if(result.status._id == 4){
                    status = 'error';
                    errorMessage = result.status.description;
                    break;
                }
                else{
                    status = 'wrong';
                    errorMessage = result.status.description;
                    break;
                }
           }
        }


        submissionResult.status = status;
        submissionResult.testCasesPassed = testCasesPassed;
        submissionResult.runtime = runtime;
        submissionResult.memory = memory;
        submissionResult.errorMessage = errorMessage;
        await submissionResult.save();


        if(!req.user.problemSolved.includes(problemid)){
            req.user.problemSolved.push(problemid);
            await req.user.save();
        }

        return res.status(200).json({message:'Problem submitted successfully', submission:submissionResult});
    } catch (error) {
        return res.status(500).json({message:'Error submitting problem', error:error.message});
    }
}

export const runCode = async(req,res) => {
    try {
        const userid = req.user._id;
        const problemid = req.params.problemId;
        const {code,language} = req.body;

        if(!userid || !problemid || !code || !language){
            return res.status(400).json({message:'Invalid request parameters'});
        }

        const problem = await Problem.findById(problemid);
        if(!problem){
            return res.status(404).json({message:'Problem not found'});
        }

        //now submit code to judgeO
        const languageId = getLanguageIdByName(language);

        const submissions = problem.visibleTestCases.map((testcases) => {
        return {
            source_code:code,
            language_id:languageId,
            stdin:testcases.input,
            expected_output:testcases.output    
            }
        })

      const submitResult = await submitBatch(submissions);
     
      const resultToken = submitResult.map(value=>value.token);

      const testResult = await submitToken(resultToken);

        return res.status(200).json({message:'Problem submitted successfully', testResult:testResult});
    } catch (error) {
        return res.status(500).json({message:'Error submitting problem', error:error.message});
    }
}    

