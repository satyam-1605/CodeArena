const Problem = require("../models/problem")
const Submission= require("../models/submission")
const User = require("../models/user");
const {getLanguageById,submitBatch,submitToken}= require("../utils/ProblemUtility")
const { recordDailySolve } = require("./dailyController");
const { checkAchievements } = require("../utils/achievements");






const SubmitCode = async (req,res)=>{
 
    try{
      const userId= req.result?._id;
      const problemId= req.params.id?.trim();

      let {code,language} = req.body;

      if(!userId||!code||!problemId||!language)
        return res.status(400).send("Some field missing");

      if(language==='cpp') language='c++';
      console.log(language);

      //Fetch the problem from database
      const problem = await Problem.findById(problemId);
      if (!problem) {
      return res.status(404).send("Problem not found");
      }

      const submittedResult = await Submission.create({
        userId,
        problemId,
        code,
        language,
        testCasesPassed:0,
        status:'pending',
        testCasesTotal:problem.hiddenTestCases.length
       })
       //judge0 ko submit krna h
      const languageId = getLanguageById(language);

      const submissions =problem.hiddenTestCases.map((testcases)=>({
          source_code:code,
          language_id: languageId,
          stdin:testcases.input,
          expected_output:testcases.output
        }));
     
     const submitResult = await submitBatch(submissions);
     const resultToken= submitResult.map((value)=>value.token);
     const testResult = await  submitToken(resultToken);

     //submittedResult ko upgrade karo

     let testCasesPassed=0;
     let runtime=0;
     let memory=0;
     let status='accepted';
     let errorMessage =null;


     for(const test of testResult){
       if(test.status_id==3){
        testCasesPassed++;
        runtime = runtime+parseFloat(test.time)
        memory= Math.max(memory,test.memory)
       }
       else{
        if(test.status_id==4){
            status='error'
            errorMessage=test.stderr;
        }
        else{
            status='wrong'
            errorMessage=test.stderr;
        }
       }
     }
     
      submittedResult.status = status;
      submittedResult.testCasesPassed=testCasesPassed;
      submittedResult.errorMessage= errorMessage;
      submittedResult.runtime = runtime;
      submittedResult.memory= memory;

      await submittedResult.save();
      
      //ProblemId ko insert karege Userschema ke problemsolved mein if it is not present

    //  if(!req.result.problemSolved.includes(problemId)){
    //   req.result.problemSolved.push(problemId)
    //   await req.result.save();
    //  }
    let newAchievements = [];
    let dailyBonus = false;

    if (status === "accepted") {
      await User.findByIdAndUpdate(
        userId,
        { $addToSet: { problemSolved: problemId } }
      );
      // Check if it's today's daily problem
      dailyBonus = await recordDailySolve(userId, problemId);
      // Check for new achievements
      newAchievements = await checkAchievements(userId);
    }
       
     const accepted = (status == 'accepted')
     res.status(201).json({
      accepted,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory,
      dailyBonus,
      newAchievements
    });



    }
    catch(err){
        res.status(500).send("Internal Server Error:"+err)
    }


}

const runCode = async (req,res)=>{
 
    try{
      const userId= req.result?._id;
      const problemId= req.params.id?.trim();

      let {code,language} = req.body;

      if(!userId||!code||!problemId||!language)
        return res.status(400).send("Some field missing");

      //Fetch the problem from database
      const problem = await Problem.findById(problemId);
      if (!problem) {
      return res.status(404).send("Problem not found");
      }

      if(language==='cpp')
        language='c++'

    
       //judge0 ko submit krna h
      const languageId = getLanguageById(language);

      const submissions =problem.visibleTestCases.map((testcases)=>({
          source_code:code,
          language_id: languageId,
          stdin:testcases.input,
          expected_output:testcases.output
        }));
     
     const submitResult = await submitBatch(submissions);
     const resultToken= submitResult.map((value)=>value.token);
     const testResult = await  submitToken(resultToken);

 
    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          if(test.status_id==4){
            status = false
            errorMessage = test.stderr
          }
          else{
            status = false
            errorMessage = test.stderr
          }
        }
    }

   
  
    res.status(201).json({
       success:status,
       testCases: testResult,
       runtime,
       memory
     });
    }

    
    catch(err){
        res.status(500).send("Internal Server Error:"+err)
    }


}




const runCustom = async (req, res) => {
  try {
    let { code, language, input } = req.body;
    if (!code || !language) return res.status(400).send("Missing code or language");

    if (language === 'cpp') language = 'c++';
    const languageId = getLanguageById(language);

    const submissions = [{
      source_code: code,
      language_id: languageId,
      stdin: input || ''
    }];

    const submitResult = await submitBatch(submissions);
    const resultToken = submitResult.map(v => v.token);
    const testResult = await submitToken(resultToken);
    const t = testResult[0];

    res.status(200).json({
      success: t.status_id === 3,
      stdout: t.stdout || '',
      stderr: t.stderr || '',
      compile_output: t.compile_output || '',
      status: t.status?.description || 'Unknown',
      runtime: parseFloat(t.time) || 0,
      memory: t.memory || 0
    });
  } catch (err) {
    res.status(500).send("Internal Server Error: " + err.message);
  }
};

module.exports={SubmitCode,runCode,runCustom};