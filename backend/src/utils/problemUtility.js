const axios = require('axios');


const getLanguageById = (lang)=>{

    const language = {
        "c++":54,
        "java":62,
        "javascript":63
    }

    const langId = language[lang.toLowerCase()];

    if (!langId) {
        throw new Error(`Unsupported language: ${lang}. Supported languages: C++, Java, JavaScript`);
    }

    return langId;
}


const submitBatch = async (submissions)=>{


const options = {
  method: 'POST',
  url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
  params: {
    base64_encoded: 'false'
  },
  headers: {
    'x-rapidapi-key': process.env.JUDGE0_KEY,
    'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
    'Content-Type': 'application/json'
  },
  data: {
    submissions
  }
};

async function fetchData() {
	try {
		const response = await axios.request(options);
		return response.data;
	} catch (error) {
		console.error(error);
	}
}

 return await fetchData();

}


const waiting = (timer)=>{
  return new Promise(resolve => setTimeout(resolve, timer));
}

// ["db54881d-bcf5-4c7b-a2e3-d33fe7e25de7","ecc52a9b-ea80-4a00-ad50-4ab6cc3bb2a1","1b35ec3b-5776-48ef-b646-d5522bdeb2cc"]

const submitToken = async(resultToken)=>{
  const MAX_RETRIES = 30; // Maximum 30 attempts (30 seconds)
  const POLL_INTERVAL = 1000; // 1 second between polls

  const options = {
    method: 'GET',
    url: 'https://judge0-ce.p.rapidapi.com/submissions/batch',
    params: {
      tokens: resultToken.join(","),
      base64_encoded: 'false',
      fields: '*'
    },
    headers: {
      'x-rapidapi-key': process.env.JUDGE0_KEY,
      'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
    }
  };

  async function fetchData() {
    try {
      const response = await axios.request(options);
      return response.data;
    } catch (error) {
      console.error("Judge0 API Error:", error.message);
      return null;
    }
  }

  let retries = 0;

  while(retries < MAX_RETRIES){
    const result = await fetchData();

    // Handle API failure
    if (!result || !result.submissions) {
      retries++;
      await waiting(POLL_INTERVAL);
      continue;
    }

    const IsResultObtained = result.submissions.every((r) => r.status_id > 2);

    if(IsResultObtained)
      return result.submissions;

    retries++;
    await waiting(POLL_INTERVAL);
  }

  // Timeout reached - return error status
  throw new Error("Code execution timed out. Please try again.");
}


module.exports = {getLanguageById,submitBatch,submitToken};








// 


