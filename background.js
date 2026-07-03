
// Background script for Chrome Extension
// Handles notifications and background tasks

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'showNotification') {
        showNotification(request.title, request.message);
    }
});

// Show notification function
function showNotification(title, message) {
    chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: title,
        message: message,
        priority: 1
    }, (notificationId) => {
        // Auto-clear notification after 5 seconds
        setTimeout(() => {
            chrome.notifications.clear(notificationId);
        }, 5000);
    });
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        // Show welcome notification
        showNotification(
            'AI Misinformation Detector Installed',
            'Click the extension icon to start verifying content!'
        );
    }
});

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
    // Open popup when notification is clicked
    chrome.action.openPopup();
});