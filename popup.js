const tabButtons = document.querySelectorAll('.tab-button');
const tabContents = document.querySelectorAll('.tab-content');
const imageUploadArea = document.getElementById('image-upload-area');
const imageInput = document.getElementById('image-input');
const imageInfo = document.getElementById('image-info');
const removeImageBtn = document.getElementById('remove-image');
const verifyImageBtn = document.getElementById('verify-image');
const videoUrlInput = document.getElementById('video-url');
const verifyVideoBtn = document.getElementById('verify-video');
const textContentInput = document.getElementById('text-content');
const verifyTextBtn = document.getElementById('verify-text');
const resultsSection = document.getElementById('results-section');
const resultCard = document.getElementById('result-card');
const resultStatus = document.getElementById('result-status');
const resultConfidence = document.getElementById('result-confidence');
const resultDetails = document.getElementById('result-details');
const loading = document.getElementById('loading');
const backendUrlInput = document.getElementById('backend-url');
const saveSettingsBtn = document.getElementById('save-settings');

// State
let currentFile = null;
let backendUrl = 'http://localhost:8000';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    setupEventListeners();
});

// Load saved settings
function loadSettings() {
    chrome.storage.sync.get(['backendUrl'], (result) => {
        if (result.backendUrl) {
            backendUrl = result.backendUrl;
            backendUrlInput.value = backendUrl;
        }
    });
}

// Setup event listeners
function setupEventListeners() {
    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => switchTab(button.dataset.tab));
    });

    // Image upload
    imageUploadArea.addEventListener('click', () => imageInput.click());
    imageUploadArea.addEventListener('dragover', handleDragOver);
    imageUploadArea.addEventListener('dragleave', handleDragLeave);
    imageUploadArea.addEventListener('drop', handleDrop);
    imageInput.addEventListener('change', handleImageSelect);
    removeImageBtn.addEventListener('click', removeImage);
    verifyImageBtn.addEventListener('click', verifyImage);

    // Video verification
    videoUrlInput.addEventListener('input', () => {
        verifyVideoBtn.disabled = !videoUrlInput.value.trim();
    });
    verifyVideoBtn.addEventListener('click', verifyVideo);

    // Text verification
    textContentInput.addEventListener('input', () => {
        verifyTextBtn.disabled = !textContentInput.value.trim();
    });
    verifyTextBtn.addEventListener('click', verifyText);

    // Settings
    saveSettingsBtn.addEventListener('click', saveSettings);
}

// Tab switching functionality
function switchTab(tabName) {
    // Update tab buttons
    tabButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab contents
    tabContents.forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Hide results when switching tabs
    hideResults();
}

// Image upload handlers
function handleDragOver(e) {
    e.preventDefault();
    imageUploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    imageUploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    imageUploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        handleImageFile(files[0]);
    }
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleImageFile(file);
    }
}

function handleImageFile(file) {
    currentFile = file;
    
    // Show file info
    imageInfo.style.display = 'flex';
    imageInfo.querySelector('.file-name').textContent = file.name;
    
    // Hide upload area
    imageUploadArea.style.display = 'none';
    
    // Enable verify button
    verifyImageBtn.disabled = false;
}

function removeImage() {
    currentFile = null;
    imageInput.value = '';
    imageInfo.style.display = 'none';
    imageUploadArea.style.display = 'block';
    verifyImageBtn.disabled = true;
    hideResults();
}

// Verification functions
async function verifyImage() {
    if (!currentFile) return;

    showLoading();
    
    try {
        const formData = new FormData();
        formData.append('image', currentFile);
        
        const response = await fetch(`${backendUrl}/verify-image`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        displayResult(result);
        
        // Send notification
        sendNotification('Image Verification Complete', `Result: ${result.status}`);
        
    } catch (error) {
        console.error('Error verifying image:', error);
        displayError('Failed to verify image. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
}

async function verifyVideo() {
    const videoUrl = videoUrlInput.value.trim();
    if (!videoUrl) return;

    showLoading();
    
    try {
        const response = await fetch(`${backendUrl}/verify-video`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ video_url: videoUrl })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        displayResult(result);
        
        // Send notification
        sendNotification('Video Verification Complete', `Result: ${result.status}`);
        
    } catch (error) {
        console.error('Error verifying video:', error);
        displayError('Failed to verify video. Please check the URL and try again.');
    } finally {
        hideLoading();
    }
}

async function verifyText() {
    const textContent = textContentInput.value.trim();
    if (!textContent) return;

    showLoading();
    
    try {
        const response = await fetch(`${backendUrl}/verify-text`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: textContent })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        displayResult(result);
        
        // Send notification
        sendNotification('Text Verification Complete', `Result: ${result.status}`);
        
    } catch (error) {
        console.error('Error verifying text:', error);
        displayError('Failed to verify text. Please check your connection and try again.');
    } finally {
        hideLoading();
    }
}

// Display functions
function displayResult(result) {
    // Show results section
    resultsSection.style.display = 'block';
    
    // Update status
    resultStatus.textContent = result.status.toUpperCase();
    resultStatus.className = `result-status ${result.status.toLowerCase()}`;
    
    // Update confidence if available
    if (result.confidence) {
        resultConfidence.textContent = `Confidence: ${Math.round(result.confidence * 100)}%`;
        resultConfidence.style.display = 'block';
    } else {
        resultConfidence.style.display = 'none';
    }
    
    // Update details
    if (result.details) {
        resultDetails.textContent = result.details;
        resultDetails.style.display = 'block';
    } else {
        resultDetails.style.display = 'none';
    }
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function displayError(message) {
    resultsSection.style.display = 'block';
    resultStatus.textContent = 'ERROR';
    resultStatus.className = 'result-status fake';
    resultConfidence.style.display = 'none';
    resultDetails.textContent = message;
    resultDetails.style.display = 'block';
}

function showLoading() {
    loading.style.display = 'block';
    hideResults();
}

function hideLoading() {
    loading.style.display = 'none';
}

function hideResults() {
    resultsSection.style.display = 'none';
}

// Settings functions
function saveSettings() {
    const newBackendUrl = backendUrlInput.value.trim();
    if (newBackendUrl) {
        backendUrl = newBackendUrl;
        chrome.storage.sync.set({ backendUrl: newBackendUrl }, () => {
            // Visual feedback
            saveSettingsBtn.textContent = 'Saved!';
            saveSettingsBtn.style.background = '#28a745';
            
            setTimeout(() => {
                saveSettingsBtn.textContent = 'Save';
                saveSettingsBtn.style.background = '#28a745';
            }, 2000);
        });
    }
}

// Notification function
function sendNotification(title, message) {
    chrome.runtime.sendMessage({
        action: 'showNotification',
        title: title,
        message: message
    });
}

