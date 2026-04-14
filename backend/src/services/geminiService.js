const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

exports.generateInterviewQuestion = async (difficulty, topic = 'general') => {
    try {
        const topicInstruction = topic && topic !== 'general'
            ? `The question must be specifically about ${topic}.`
            : 'The question can be about any data structures and algorithms topic.';

        const prompt = `You are a technical interviewer at a top tech company conducting a verbal/conceptual mock interview (NOT a coding test).
Generate one ${difficulty} level data structures and algorithms interview question.
${topicInstruction}

RULES:
- Ask conceptual, explanatory, or scenario-based questions that the candidate answers verbally.
- DO NOT ask the candidate to write code, implement a function, or solve a coding problem.
- Good question types: "Explain how X works", "Compare X vs Y", "When would you use X over Y?", "What is the time complexity of X and why?", "Walk me through how you would approach solving X", "What are the trade-offs between X and Y?", "Describe a real-world scenario where X is useful".
- The question should test conceptual understanding and ability to explain clearly, NOT coding ability.
- Write the question in plain text. DO NOT use any markdown formatting like *, **, \`, #, or bullet points in the questionText.
- Keep the question concise — 2-3 sentences max.

Respond ONLY with a JSON object:
{"questionText": "The interview question in plain text", "expectedAnswer": "Brief description of what a strong answer should cover"}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const textResponse = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(textResponse);
    } catch (error) {
        console.error("Gemini Generation Error", error);
        throw new Error("Failed to generate question");
    }
};

exports.evaluateAnswer = async (questionText, userAnswer) => {
    try {
        // Sanitize inputs to prevent prompt injection
        const sanitizeInput = (str) => {
            if (typeof str !== 'string') return '';
            return str
                .replace(/[\r\n]{2,}/g, '\n')
                .substring(0, 5000);
        };
        
        const sanitizedQuestion = sanitizeInput(questionText);
        const sanitizedAnswer = sanitizeInput(userAnswer);
        
        const prompt = `You are evaluating a candidate's verbal response in a technical mock interview about data structures and algorithms.

--- QUESTION ---
${sanitizedQuestion}

--- CANDIDATE'S ANSWER ---
${sanitizedAnswer}

--- EVALUATION CRITERIA ---
1. Correctness — Is the explanation factually accurate?
2. Depth — Does the candidate demonstrate deep understanding, not just surface-level knowledge?
3. Clarity — Is the explanation well-structured and easy to follow?
4. Completeness — Are edge cases, trade-offs, or complexities mentioned where relevant?
5. Communication — Would this answer impress an interviewer?

FORMATTING RULES:
- Write your feedback in plain text only. DO NOT use markdown like *, **, \`, #, or bullet symbols.
- Structure feedback as: first mention strengths, then areas for improvement, then a specific suggestion.
- Be encouraging but honest. Be specific — reference what the candidate said.
- Keep feedback to 3-5 sentences.

Respond ONLY with a JSON object:
{"score": <number from 1 to 100>, "feedback": "Your plain-text feedback here"}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const textResponse = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        const result = JSON.parse(textResponse);
        
        // Validate parsed result
        if (typeof result.score !== 'number' || result.score < 1 || result.score > 100) {
            result.score = 50;
        }
        if (typeof result.feedback !== 'string') {
            result.feedback = 'Unable to process feedback';
        }
        
        return result;
    } catch (error) {
        console.error("Gemini Evaluation Error", error);
        throw new Error("Failed to evaluate answer");
    }
};

exports.generateSessionSummary = async (questions, answers, difficulty, topic) => {
    try {
        const qaPairs = questions.map((q, i) => {
            const answer = answers.find(a => a.questionId?.toString() === q._id?.toString());
            return `Q${i + 1}: ${q.questionText}\nAnswer: ${answer?.userAnswer || 'Not answered'}\nScore: ${answer?.score || 0}/100`;
        }).join('\n\n');

        const prompt = `You are a technical interview coach reviewing a completed mock interview session.

Difficulty: ${difficulty}
Topic: ${topic || 'general'}

Interview Q&A:
${qaPairs}

Write a performance summary for the candidate.

FORMATTING RULES:
- Write in plain text only. DO NOT use markdown like *, **, \`, #, or bullet symbols.
- Cover: overall performance, key strengths shown, specific weaknesses to work on, and one actionable recommendation for improvement.
- Be encouraging but constructive. Reference specific questions where relevant.
- Keep it to 3-5 sentences.

Respond ONLY with a JSON object:
{"summary": "Your plain-text performance summary here", "overallScore": <number from 1 to 100>}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const textResponse = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(textResponse);
    } catch (error) {
        console.error("Gemini Summary Error", error);
        throw new Error("Failed to generate session summary");
    }
};
