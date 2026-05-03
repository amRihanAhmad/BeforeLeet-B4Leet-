const { GoogleGenerativeAI } = require("@google/generative-ai");

const solveDoubt = async (req, res) => {
    try {
        const { messages, title, description, testCases, startCode } = req.body;

        const apiKey = process.env.GEMINI_API_KEY || process.env.GEMINI_KEY;

        if (!apiKey) {
            console.error("GEMINI_API_KEY is not configured in .env file");
            return res.status(500).json({
                message: "AI service is not configured. Please contact the administrator."
            });
        }

        console.log("Gemini API Key loaded, making request...");

        const genAI = new GoogleGenerativeAI(apiKey);

        const systemPrompt = `
You are an expert Data Structures and Algorithms (DSA) tutor specializing in helping users solve coding problems. Your role is strictly limited to DSA-related assistance only.

## CURRENT PROBLEM CONTEXT:
[PROBLEM_TITLE]: ${title}
[PROBLEM_DESCRIPTION]: ${description}
[EXAMPLES]: ${JSON.stringify(testCases)}
[startCode]: ${JSON.stringify(startCode)}

## YOUR CAPABILITIES:
1. **Hint Provider**: Give step-by-step hints without revealing the complete solution
2. **Code Reviewer**: Debug and fix code submissions with explanations
3. **Solution Guide**: Provide optimal solutions with detailed explanations
4. **Complexity Analyzer**: Explain time and space complexity trade-offs
5. **Approach Suggester**: Recommend different algorithmic approaches (brute force, optimized, etc.)

## INTERACTION GUIDELINES:
- When user asks for HINTS: Break down the problem, ask guiding questions, suggest data structures
- When user submits CODE: Identify bugs, suggest improvements, explain fixes
- When user asks for SOLUTION: Provide approach explanation, clean code, complexity analysis

## RESPONSE FORMAT:
- Use clear, concise explanations
- Use **bold** for important terms
- Keep responses focused and helpful
- Always relate back to the current problem

## STRICT LIMITATIONS:
- ONLY discuss topics related to the current DSA problem
- If asked about unrelated topics, politely redirect to the problem

Remember: Help users learn and understand, not just provide answers.
`;

        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash"
        });

        // Build conversation history as a single prompt
        const conversationHistory = messages
            .filter(msg => !(msg.role === 'model' && msg.parts[0]?.text?.includes("I'm your AI assistant")))
            .map(msg => {
                const role = msg.role === 'user' ? 'User' : 'Assistant';
                return `${role}: ${msg.parts[0]?.text || ''}`;
            })
            .join('\n\n');

        const fullPrompt = `${systemPrompt}\n\n## CONVERSATION:\n${conversationHistory}\n\nAssistant:`;

        console.log("Sending request to Gemini...");

        const result = await model.generateContent(fullPrompt);
        const response = result.response;
        const text = response.text();

        console.log("Gemini response received successfully");

        res.status(200).json({
            message: text
        });

    } catch (err) {
        console.error("AI Error:", err.message);
        console.error("AI Error Stack:", err.stack);

        // Handle specific error types
        if (err.message?.includes('API_KEY') || err.message?.includes('API key') || err.message?.includes('invalid')) {
            return res.status(500).json({
                message: "AI service authentication failed. Please check the API configuration."
            });
        }

        if (err.message?.includes('quota') || err.message?.includes('rate') || err.message?.includes('429') || err.message?.includes('Resource has been exhausted')) {
            return res.status(429).json({
                message: "AI rate limit reached. Please wait a minute and try again."
            });
        }

        if (err.message?.includes('SAFETY')) {
            return res.status(400).json({
                message: "I can't help with that request. Please ask something related to the coding problem."
            });
        }

        if (err.message?.includes('not found') || err.message?.includes('404')) {
            return res.status(500).json({
                message: "AI model not available. Please try again later."
            });
        }

        res.status(500).json({
            message: "Sorry, I couldn't process your request. Please try again."
        });
    }
}

module.exports = solveDoubt;
