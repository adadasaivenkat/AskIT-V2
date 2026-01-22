const { GoogleGenerativeAI } = require("@google/generative-ai");

// Collect all Gemini API keys from environment variables
const apiKeys = Object.keys(process.env)
    .filter(key => key.startsWith('GEMINI_API_KEY'))
    .map(key => process.env[key])
    .filter(val => val && val.trim() !== "");

if (apiKeys.length === 0) {
    console.error("CRITICAL: No GEMINI_API_KEY found in environment variables.");
} else {
    console.log(`🤖 Gemini API: Loaded ${apiKeys.length} key(s). Rotation enabled.`);
}

let currentKeyIndex = 0;

/**
 * Gets a GenAI instance for the current key
 */
function getGenAI() {
    return new GoogleGenerativeAI(apiKeys[currentKeyIndex]);
}

/**
 * Rotates to the next available API key
 */
function rotateKey() {
    if (apiKeys.length <= 1) return false;
    currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
    console.log(`⚠️ Rate limit hit. Rotating to Gemini API Key #${currentKeyIndex + 1}...`);
    return true;
}

/**
 * Wrapper for Gemini calls with automatic rotation and retry on 429/503 errors
 */
async function callGemini(operation, maxRetries = apiKeys.length) {
    let lastError;
    for (let i = 0; i < maxRetries; i++) {
        try {
            const genAI = getGenAI();
            return await operation(genAI);
        } catch (error) {
            lastError = error;
            const errorMsg = error.message?.toLowerCase() || "";
            const isQuotaError = error.status === 429 || errorMsg.includes("429") || errorMsg.includes("quota");
            const isOverloadError = error.status === 503 || errorMsg.includes("503") || errorMsg.includes("overload") || errorMsg.includes("overloaded");

            if (isQuotaError || isOverloadError) {
                if (isOverloadError) {
                    console.log(`⏳ Model is overloaded. Waiting 1s before retrying...`);
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }

                if (i === apiKeys.length - 1) {
                    const failType = isQuotaError ? "QUOTA_EXCEEDED" : "MODEL_OVERLOADED";
                    console.error(`❌ ALL KEYS FAILED: ${failType} across all available keys.`);
                    const finalErr = new Error(failType);
                    finalErr.status = isQuotaError ? 429 : 503;
                    throw finalErr;
                }

                if (isQuotaError) rotateKey();
                continue; // Retry
            }
            throw error;
        }
    }
    throw lastError;
}

async function generateEmbedding(text) {
    return await callGemini(async (genAI) => {
        const model = genAI.getGenerativeModel({ model: "text-embedding-004" });
        const result = await model.embedContent(text);
        return result.embedding.values;
    });
}

async function generateAnswer(context, query) {
    return await callGemini(async (genAI) => {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `
    You are a helpful AI assistant for the internal "AskIT" knowledge base.
    Use the following context documents to answer the user's question. 
    If the answer is found in the context, provide it clearly. Do not explicitly mention the source document names in the text of your answer, as they will be displayed separately.
    If the answer is NOT found in the context, simply say "I could not find the answer in the uploaded documents." and do not try to make up an answer yet.
    
    Context:
    ${context}

    User Question: ${query}
    `;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    });
}

async function generateWebAnswer(query) {
    return await callGemini(async (genAI) => {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `
        You are a generic helpful assistant. The user asked a question that was not found in their internal documents.
        Please answer the question using your general knowledge or search capabilities.
        
        User Question: ${query}
        `;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    });
}

module.exports = {
    generateEmbedding,
    generateAnswer,
    generateWebAnswer
};
