import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

// Load environment variables from .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../.env');

dotenv.config({ path: envPath });

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

console.log("Checking API Key...");
if (!apiKey) {
  console.error("❌ Error: GOOGLE_GENERATIVE_AI_API_KEY is missing from .env file.");
  process.exit(1);
}
console.log("✅ API Key found (starts with: " + apiKey.substring(0, 4) + "...)");

const genAI = new GoogleGenerativeAI(apiKey);

async function testConnection() {
  console.log("\nTesting connection to Google Generative AI...");
  try {
    // Try to get a model and run a simple prompt
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hello, are you working?");
    const response = await result.response;
    console.log("✅ Success! Model 'gemini-1.5-flash' responded:");
    console.log("   " + response.text().trim());
  } catch (error) {
    console.error("❌ Connection Test Failed:");
    console.error("   Error Message: " + error.message);
    
    if (error.message.includes("API key not valid")) {
      console.error("\n   >>> DIAGNOSIS: The API Key in your .env file is invalid.");
    } else if (error.message.includes("User location is not supported")) {
      console.error("\n   >>> DIAGNOSIS: You are in a region where this API is not available (e.g. some parts of Europe) without enabling billing or specific settings.");
    } else if (error.message.includes("404")) {
      console.error("\n   >>> DIAGNOSIS: The model 'gemini-1.5-flash' was not found. This usually means the API Key is valid but has no access to this model, or the project is not set up correctly.");
    }
  }
}

testConnection();
