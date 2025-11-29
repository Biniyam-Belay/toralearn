import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function listAvailableModels() {
    console.log("\nFetching available models...");
    try {
        // While there isn't a direct listModels on the client instance in some versions,
        // we can use the API key to fetch from the REST endpoint directly to be sure.
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        
        if (data.error) {
             console.error("❌ API Error:", data.error.message);
             return;
        }

        if (data.models) {
            console.log("✅ Available Models for this API Key:");
            data.models.forEach(m => {
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                     console.log(`   - ${m.name} (${m.displayName})`);
                }
            });
        } else {
            console.log("❌ No models found in response.");
            console.log(JSON.stringify(data, null, 2));
        }

    } catch (error) {
        console.error("❌ Failed to list models:", error);
    }
}

listAvailableModels();
