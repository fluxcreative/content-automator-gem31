# Daily Content Automator (Gemini 3.1 Edition)

Pipeline to automate the creation of images (or text) and post to a web server. This was designed for a daily comic strip, but could be updated and used for blog posts, social media automation, etc. Probably better tools for that end of things, but I had a specific need for Gemini 3.1 image model. Also, probably better ways to handle the API instead of PHP in 2026, but I am old and came up with PHP, so easiest for me.

---

## Billing & Account Setup

**Image generation via API is a paid feature.** * **Active Billing Required:** Your Google Cloud Project must have an active payment method attached.
* **Pay-As-You-Go:** While Gemini text calls often have a free tier, image generation (Nano Banana 2 / Gemini 3.1) may require a "Pay-as-you-go" plan - depending on model used. 
* **Setup:** Ensure billing is enabled at [console.cloud.google.com/billing](https://console.cloud.google.com/billing) before running this script, or the API will return a `402 Payment Required` error.

---

## The Endpoint

If you experience a **404 Not Found** error, you may be hitting any number of issues, but my specific issue was a "Vertex AI" vs "AI Studio" conflict. 

* **This script:** Uses the `generativelanguage.googleapis.com` endpoint (Google AI Studio). It uses a simple API Key.
* **Vertex AI:** Uses the `aiplatform.googleapis.com` endpoint. This is an enterprise service requiring OAuth.
* **Fix:** Use the API Key from [aistudio.google.com](https://aistudio.google.com) and the `v1beta` URL provided in the code.

---

## Prerequisites

1.  **Google AI Studio key:** Get your key at [aistudio.google.com](https://aistudio.google.com).
2.  **Web server:** A PHP-enabled server with the **GD Image Library** installed.
3.  **Google Sheet:** A spreadsheet with:
    * **Column A:** Dates (Format: YYYY-MM-DD)
    * **Column B:** Text Prompts (The subject of the day)

---

## Installation

### Server Side (PHP)
1.  Upload `receiver.php` to your web server.
2.  Update the `$secret_key` variable to a (recommended) strong passphrase.
3.  Ensure the target folder has **write permissions** (775).

### The Google Side (Apps Script)
1.  Open your Google Sheet and go to **Extensions > Apps Script**.
2.  Paste the contents of `Code.gs`.
3.  Update the **Configuration** variables at the top (API Key, Server URL, Secret Key).

### Automation (The Trigger)
1.  In the Apps Script editor, click the **Triggers (Clock Icon)** on the left.
2.  Click **+ Add Trigger**.
3.  Function: `runDailyGemWorkflow` | Event: `Time-driven` | Type: `Day timer` | Time: `2am to 3am`. Or, adjust as you wish.

---

## Modifying the Workflow

### Switching Models
| Model | Model ID | Best For... |
| :--- | :--- | :--- |
| **Gemini 3.1 Flash Image** | `gemini-3.1-flash-image-preview` | **Default.** Best for text rendering and comic styles. Necessary for me to get similar output as Web UI |
| **Gemini 2.5 Flash Image** | `gemini-2.5-flash-image` | Faster generation, good for simple visual concepts. |
| **Gemini 2.5 Pro (Text)** | `gemini-2.5-pro` | Stable daily text generation (blog posts, etc). |

**To output text instead of images:**
Change `responseModalities` in the code from `["IMAGE"]` to `["TEXT"]`.

---

## Recommended Prompt for AI Assistants
If you wish to rebuild or modify this logic using an AI assistant, you can try to use the below prompt ... no guarantees, but it should capture the general concept for you. Things more forward, and I am not likely to keep up this repo once Google makes this workflow accessible without code, I will do that. Adjust the details below to fit your needs.

> "Write a Google Apps Script that reads a prompt from a Google Sheet based on today's date (YYYY-MM-DD). Send that prompt to the Gemini API (v1beta generateContent) using an API Key. Request an image output using 'responseModalities': ['IMAGE']. POST the resulting Base64 image to an external PHP URL protected by a shared secret key header. Provide a companion PHP script that receives the data, saves it as a PNG, and uses the PHP GD library (with a 20MB memory limit) to create a secondary WebP version. Include logic to handle Gemini 3.1 billing/quota error responses."