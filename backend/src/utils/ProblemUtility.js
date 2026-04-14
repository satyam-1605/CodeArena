const axios = require('axios');
const JUDGE0_URL = "http://localhost:2358";

const getLanguageById= (lang)=>{

    const language={
        "c++":54,
        "c":50,
        "java":62,
        "javascript":63,
        "python":71,
        "go":60,
        "rust":73,
        "typescript":74
    }
    
    const key = (lang || '').toLowerCase();
    const mapped = language[key];
    
    if (!mapped) {
        throw new Error(`Unsupported language: ${lang}. Supported languages: ${Object.keys(language).join(', ')}`);
    }

    return mapped;
}

    const submitBatch = async (submissions)=>{

        const options = {
          method: 'POST',
          url: `${JUDGE0_URL}/submissions/batch`,
          params: {
            base64_encoded: 'false'
          },
          headers: {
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

  const waiting = async (timer) => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(1);
        }, timer);
    });
}

    const submitToken = async(resultToken)=>{
      const options = {
        method: 'GET',
        url:  `${JUDGE0_URL}/submissions/batch`,
        params: {
          tokens: resultToken.join(","),
          base64_encoded: 'false',
          fields: '*'
        },
        headers: {
         "Content-Type": "application/json",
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
      
      
       while(true){
      
       const result =  await fetchData();
      
        const IsResultObtained =  result.submissions.every((r)=>r.status.id>2);
      
        if(IsResultObtained)
          return result.submissions;
      
        
        await waiting(1000);
      }
    }


module.exports = {getLanguageById,submitBatch,submitToken};