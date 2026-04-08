/**
 * Content Automator (Gemini 3.1 Edition)
 * Automated daily content generation and off-server posting.
 */

function runDailyGemWorkflow() {
  // --- UPDATE THESE! ---
  const API_KEY = "YOUR_AI_STUDIO_KEY_HERE"; 
  const DREAMHOST_URL = "https://yourdomain.com/receiver.php"; // Your server endpoint to receive the image
  const SECRET_KEY = "YOUR_SHARED_SECRET_HERE";
  const SHEET_NAME = "Sheet1"; // Update if not Sheet1
  // -------------------------------------

  try {
    // get data from sheet
    const sheetData = getPromptFromSheet(SHEET_NAME);
    console.log("Found prompt for " + sheetData.date + ": " + sheetData.prompt);

    // generate using Gemini
    console.log("Generating via Gemini API...");
    const base64Image = generateImageGeminiAPI(sheetData.prompt, API_KEY);
    
    // send to server
    console.log("Shipping to server as " + sheetData.date + ".png");
    const options = {
      "method": "post",
      "contentType": "application/json",
      "headers": { "X-Api-Key": SECRET_KEY },
      "payload": JSON.stringify({ 
        "image_data": base64Image,
        "file_name": sheetData.date + ".png" 
      }),
      "muteHttpExceptions": true
    };
    
    const response = UrlFetchApp.fetch(DREAMHOST_URL, options);
    console.log("Success! Server Response: " + response.getContentText());

  } catch (e) {
    console.error("Critical Workflow Error: " + e.toString());
  }
}

/**
 * Gemini 3.1 Multimodal Engine
 */
function generateImageGeminiAPI(prompt, apiKey) {
  // We use v1beta for Preview models like Gemini 3.1
  const MODEL_ID = "gemini-3.1-flash-image-preview";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:generateContent?key=${apiKey}`;
  const currentYear = new Date().getFullYear();

  // This ensures consistent visual output regardless of the sheet prompt
  const STYLE_INSTRUCTIONS = `
ADD YOUR STYLE INSTRUCTIONS HERE EXAMPLE:
- Style: Vibrant, colorful, and whimsical (think Dr. Seuss meets Pixar).
- Composition: Central character with a dynamic pose, surrounded by playful elements.
- Color Palette: Bright primary colors with bold contrasts.
- Detail Level: Moderate detail to maintain clarity when scaled down for social media.
- Avoid: Realistic textures, muted colors, and complex backgrounds that may not translate well in smaller formats.
  `;

  const masterPrompt = `IMAGE SPECIFICATION:\nSubject: ${prompt}\n\n${STYLE_INSTRUCTIONS}`;

  const payload = {
    "contents": [{ "parts": [{ "text": masterPrompt }] }],
    "generationConfig": {
      "responseModalities": ["IMAGE"],
      "temperature": 0.5 
    },
    "safetySettings": [
      { "category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE" },
      { "category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE" },
      { "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE" },
      { "category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE" }
    ]
  };

  const response = UrlFetchApp.fetch(url, {
    "method": "POST",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  });

  const resText = response.getContentText();
  const result = JSON.parse(resText);

  // handle API errors (billing, quota, auth)
  if (result.error) {
    throw new Error("Gemini API Error: " + result.error.message);
  }

  // extract image data
  if (result.candidates && result.candidates[0].content.parts) {
    const parts = result.candidates[0].content.parts;
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].inlineData && parts[i].inlineData.data) {
        return parts[i].inlineData.data;
      }
    }
  }

  const reason = result.candidates ? result.candidates[0].finishReason : "Unknown";
  throw new Error(`Model refused image (Reason: ${reason}). Full response: ` + resText);
}

/**
 * sheet reader
 */
function getPromptFromSheet(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName); 
  const data = sheet.getDataRange().getValues();
  const todayStr = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), "yyyy-MM-dd");

  for (let i = 1; i < data.length; i++) {
    let rowDate = data[i][0];
    if (rowDate instanceof Date) {
      let rowDateStr = Utilities.formatDate(rowDate, ss.getSpreadsheetTimeZone(), "yyyy-MM-dd");
      if (rowDateStr === todayStr) {
        return { prompt: data[i][1], date: rowDateStr };
      }
    }
  }
  throw new Error("No entry found for today's date in Column A.");
}