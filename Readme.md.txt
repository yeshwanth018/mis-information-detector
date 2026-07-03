# AI Misinformation Detector Chrome Extension

A Chrome extension that helps users verify the authenticity of images, videos, and text content using AI-powered analysis.

## Features

- **Image Verification**: Upload images to detect deepfakes and manipulated content
- **Video Verification**: Submit video URLs for authenticity analysis
- **Text Verification**: Fact-check text content for misinformation
- **Real-time Results**: Get instant verification results with confidence scores
- **Notifications**: Receive Chrome notifications when analysis is complete
- **Customizable Backend**: Configure your own FastAPI backend endpoint

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension icon will appear in your Chrome toolbar

## Usage

1. Click the extension icon in your Chrome toolbar
2. Choose the type of content you want to verify:
   - **Image**: Upload an image file or drag & drop
   - **Video**: Paste a video URL (supports various formats)
   - **Text**: Paste the text content you want to fact-check
3. Click the "Verify" button to analyze the content
4. View the results showing verification status and confidence level
5. Receive a notification when analysis is complete

## Configuration

- Click the Settings section in the popup to configure your backend URL
- Default backend URL is `http://localhost:8000`
- Save your settings to persist across browser sessions

## Backend Requirements

This extension requires a FastAPI backend with the following endpoints:

- `POST /verify-image` - Accept image file uploads
- `POST /verify-video` - Accept JSON with video_url field
- `POST /verify-text` - Accept JSON with text field

Each endpoint should return JSON with:
```json
{
    "status": "verified|fake|suspicious",
    "confidence": 0.95,
    "details": "Additional analysis details"
}
```

## File Structure

- `manifest.json` - Extension configuration
- `popup.html` - Main popup interface
- `popup.js` - Popup functionality and API calls
- `popup.css` - Styling for the popup
- `background.js` - Background script for notifications
- `icons/` - Extension icons (16x16, 48x48, 128x128)

## Development

To modify the extension:

1. Make your changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh button for your extension
4. Test your changes

## License

This project is open source and available under the MIT License.