const {getLanguageById,submitBatch,submitToken} = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo")

const createProblem = async (req,res)=>{

  // API request to authenticate user:
    const {title,description,difficulty,tags,
        visibleTestCases,hiddenTestCases,startCode,
        referenceSolution, problemCreator
    } = req.body;

    // Validate required fields
    if (!title || !description || !difficulty || !tags) {
        return res.status(400).json({ message: "Missing required fields: title, description, difficulty, or tags" });
    }

    if (!visibleTestCases || visibleTestCases.length === 0) {
        return res.status(400).json({ message: "At least one visible test case is required" });
    }

    if (!hiddenTestCases || hiddenTestCases.length === 0) {
        return res.status(400).json({ message: "At least one hidden test case is required" });
    }

    if (!referenceSolution || referenceSolution.length === 0) {
        return res.status(400).json({ message: "At least one reference solution is required" });
    }

    try{

      for(const {language,completeCode} of referenceSolution){

        if (!completeCode || completeCode.trim() === '') {
            return res.status(400).json({ message: `Reference solution for ${language} is empty` });
        }

        // source_code:
        // language_id:
        // stdin:
        // expectedOutput:

        const languageId = getLanguageById(language);

        // I am creating Batch submission
        // Normalize expected output - trim whitespace and add single newline for Judge0 comparison
        const submissions = visibleTestCases.map((testcase)=>({
            source_code:completeCode,
            language_id: languageId,
            stdin: testcase.input,
            expected_output: testcase.output.trim() + "\n"
        }));


        const submitResult = await submitBatch(submissions);

        if (!submitResult || submitResult.length === 0) {
            return res.status(500).json({ message: `Judge0 API failed for ${language}. Please try again.` });
        }

        const resultToken = submitResult.map((value)=> value.token);

        // ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]

       const testResult = await submitToken(resultToken);

       console.log(testResult);

       for(let i = 0; i < testResult.length; i++){
        const test = testResult[i];
        if(test.status_id !== 3){
          const errorMsg = test.stderr || test.compile_output || test.message || "Unknown error";
          return res.status(400).json({
            message: `Reference solution failed for ${language} on test case ${i + 1}`,
            details: {
              status: test.status?.description || "Failed",
              error: errorMsg,
              expected: visibleTestCases[i]?.output,
              actual: test.stdout
            }
          });
        }
       }

      }


      // We can store it in our DB

    const userProblem =  await Problem.create({
        ...req.body,
        problemCreator: req.result._id
      });

      res.status(201).json({ message: "Problem Saved Successfully", problemId: userProblem._id });
    }
    catch(err){
        console.error("Create Problem Error:", err);
        res.status(400).json({ message: "Error creating problem", error: err.message });
    }
}

const updateProblem = async (req,res)=>{
    
  const {id} = req.params;
  const {title,description,difficulty,tags,
    visibleTestCases,hiddenTestCases,startCode,
    referenceSolution, problemCreator
   } = req.body;

  try{

     if(!id){
      return res.status(400).send("Missing ID Field");
     }

    const DsaProblem =  await Problem.findById(id);
    if(!DsaProblem)
    {
      return res.status(404).send("ID is not persent in server");
    }
      
    for(const {language,completeCode} of referenceSolution){
         

      // source_code:
      // language_id:
      // stdin: 
      // expectedOutput:

      const languageId = getLanguageById(language);
        
      // I am creating Batch submission
      // Normalize expected output - trim whitespace and add single newline for Judge0 comparison
      const submissions = visibleTestCases.map((testcase)=>({
          source_code:completeCode,
          language_id: languageId,
          stdin: testcase.input,
          expected_output: testcase.output.trim() + "\n"
      }));


      const submitResult = await submitBatch(submissions);

      if (!submitResult || submitResult.length === 0) {
          return res.status(500).json({ message: `Judge0 API failed for ${language}. Please try again.` });
      }

      const resultToken = submitResult.map((value)=> value.token);

      // ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]

     const testResult = await submitToken(resultToken);

     for(let i = 0; i < testResult.length; i++){
      const test = testResult[i];
      if(test.status_id !== 3){
        const errorMsg = test.stderr || test.compile_output || test.message || "Unknown error";
        return res.status(400).json({
          message: `Reference solution failed for ${language} on test case ${i + 1}`,
          details: {
            status: test.status?.description || "Failed",
            error: errorMsg,
            expected: visibleTestCases[i]?.output,
            actual: test.stdout
          }
        });
      }
     }

    }


  const newProblem = await Problem.findByIdAndUpdate(id , {...req.body}, {runValidators:true, new:true});
   
  res.status(200).send(newProblem);
  }
  catch(err){
      res.status(500).send("Error: "+err);
  }
}

const deleteProblem = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

   const deletedProblem = await Problem.findByIdAndDelete(id);

   if(!deletedProblem)
    return res.status(404).send("Problem is Missing");


   res.status(200).send("Successfully Deleted");
  }
  catch(err){
     
    res.status(500).send("Error: "+err);
  }
}


const getProblemById = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

    const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution ');
   
    // video ka jo bhi url wagera le aao

   if(!getProblem)
    return res.status(404).send("Problem is Missing");

   const videos = await SolutionVideo.findOne({problemId:id});

   if(videos){   
    
   const responseData = {
    ...getProblem.toObject(),
    secureUrl:videos.secureUrl,
    thumbnailUrl : videos.thumbnailUrl,
    duration : videos.duration,
   } 
  
   return res.status(200).send(responseData);
   }
    
   res.status(200).send(getProblem);

  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

const getAllProblem = async(req,res)=>{

  try{
    // Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Filter parameters
    const { difficulty, tag, search } = req.query;

    // Build filter query
    const filter = {};
    if (difficulty && difficulty !== 'all') {
      filter.difficulty = difficulty;
    }
    if (tag && tag !== 'all') {
      filter.tags = tag;
    }
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    // Get total count for pagination info
    const totalProblems = await Problem.countDocuments(filter);
    const totalPages = Math.ceil(totalProblems / limit);

    const getProblem = await Problem.find(filter)
      .select('_id title difficulty tags')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    if(getProblem.length === 0 && page === 1)
      return res.status(404).send("No problems found");

    // Return with pagination metadata
    res.status(200).json({
      problems: getProblem,
      pagination: {
        currentPage: page,
        totalPages,
        totalProblems,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}


const solvedAllProblembyUser =  async(req,res)=>{
   
    try{
       
      const userId = req.result._id;

      const user =  await User.findById(userId).populate({
        path:"problemSolved",
        select:"_id title difficulty tags"
      });
      
      res.status(200).send(user.problemSolved);

    }
    catch(err){
      res.status(500).send("Server Error");
    }
}

const submittedProblem = async(req,res)=>{

  try{

    const userId = req.result._id;
    const problemId = req.params.pid;

   const ans = await Submission.find({userId,problemId});

  if(ans.length==0)
    res.status(200).send("No Submission is persent");

  res.status(200).send(ans);

  }
  catch(err){
     res.status(500).send("Internal Server Error");
  }
}

const getUserStats = async(req, res) => {
  try {
    const userId = req.result._id;

    // Get all submissions for this user
    const submissions = await Submission.find({ userId });

    // Calculate statistics
    const totalSubmissions = submissions.length;
    const acceptedSubmissions = submissions.filter(s => s.status === 'accepted').length;
    const wrongSubmissions = submissions.filter(s => s.status === 'wrong').length;
    const errorSubmissions = submissions.filter(s => s.status === 'error').length;

    // Calculate average runtime and memory for accepted submissions
    const acceptedSubs = submissions.filter(s => s.status === 'accepted' && s.runtime > 0);
    const avgRuntime = acceptedSubs.length > 0
      ? Math.round(acceptedSubs.reduce((sum, s) => sum + s.runtime, 0) / acceptedSubs.length)
      : 0;
    const avgMemory = acceptedSubs.length > 0
      ? Math.round(acceptedSubs.reduce((sum, s) => sum + s.memory, 0) / acceptedSubs.length)
      : 0;

    // Get submissions by language
    const languageStats = {};
    submissions.forEach(s => {
      if (!languageStats[s.language]) {
        languageStats[s.language] = { total: 0, accepted: 0 };
      }
      languageStats[s.language].total++;
      if (s.status === 'accepted') {
        languageStats[s.language].accepted++;
      }
    });

    // Get recent submissions (last 10)
    const recentSubmissions = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('problemId', 'title difficulty');

    res.status(200).json({
      totalSubmissions,
      acceptedSubmissions,
      wrongSubmissions,
      errorSubmissions,
      acceptanceRate: totalSubmissions > 0 ? Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0,
      avgRuntime,
      avgMemory,
      languageStats,
      recentSubmissions
    });
  } catch(err) {
    console.error("Get User Stats Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem,getUserStats};


