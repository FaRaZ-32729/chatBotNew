// import { retrieveContextAndImages } from "./geminiService.js";

// /**
//  * Gemini response se main topic extract karta hai for better image search
//  */
// export async function extractMainTopicFromResponse(responseText) {
//   if (!responseText || responseText.length < 20) return responseText;

//   // Shorten if too long
//   const shortText = responseText.slice(0, 500);

//   try {
//     // We can use a simple keyword based extraction first, or call Gemini again for better topic
//     const topicKeywords = [
//       "PoleKit", "Mushaba", "IoTFIY", "Gateway", "Sales Hub", "AC Kit",
//       "Solar", "Nucleus", "Vericom", "EPSN", "PackTrack"
//     ];

//     for (const keyword of topicKeywords) {
//       if (shortText.toLowerCase().includes(keyword.toLowerCase())) {
//         return keyword;
//       }
//     }

//     // Fallback: return first 60 chars of response as topic
//     return shortText.split(".").slice(0, 2).join(".").trim();
//   } catch (err) {
//     console.warn("Topic extraction failed:", err.message);
//     return shortText.slice(0, 80);
//   }
// }