// ==================== CHAT INITIALIZATION ====================
const API_BASE_URL = 'http://localhost:5000';
let chatHistory = [];
let currentChatDate = null;
let allChatDates = [];
let archivedChats = [];

// Get today's date as YYYY-MM-DD
function getTodayDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

// Get localStorage key for a specific date
function getChatStorageKey(date) {
    return `chat_day_${date}`;
}

// Initialize chat on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Chat page loaded');

    // Initialize with today's chat
    currentChatDate = getTodayDate();

    // Setup event listeners
    setupChatForm();
    setupNewChatButton();
    loadTodaysChatHistory();
    populateSidebar();
});

// ==================== SETUP NEW CHAT BUTTON ====================
function setupNewChatButton() {
    const newChatBtn = document.getElementById('newChatBtn');
    if (newChatBtn) {
        newChatBtn.addEventListener('click', () => {
            startNewChat();
        });
    }
}

// ==================== START NEW CHAT ====================
function startNewChat() {
    saveTodaysChatHistory();
    currentChatDate = getTodayDate();
    chatHistory = [];
    clearChatDisplay();
    populateSidebar();
}

// ==================== CLEAR CHAT DISPLAY ====================
function clearChatDisplay() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="message coach-message">
            <div class="message-avatar">🤖</div>
            <div class="message-content">
                <p>Hi! I'm your FitCoach. I'm here to help you with personalized workout plans, diet recommendations, and fitness advice. What would you like to know?</p>
            </div>
        </div>
    `;
    
    const suggestedQueries = document.getElementById('suggestedQueries');
    if (suggestedQueries) {
        suggestedQueries.style.display = 'block';
    }
}

// ==================== POPULATE SIDEBAR ====================
function populateSidebar() {
    const todayHistory = document.getElementById('todayHistory');
    const previousHistory = document.getElementById('previousHistory');
    
    const todayDate = getTodayDate();
    const todayChats = [];
    const previousChats = [];

    // Get all stored chat dates from localStorage
    const allStoredDates = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('chat_day_')) {
            const date = key.replace('chat_day_', '');
            allStoredDates.push(date);
        }
    }

    // Sort dates in descending order (newest first)
    allStoredDates.sort((a, b) => new Date(b) - new Date(a));

    // Categorize dates
    allStoredDates.forEach(date => {
        const chats = JSON.parse(localStorage.getItem(getChatStorageKey(date)) || '[]');
        if (chats.length === 0) return;

        const chatItem = createChatHistoryItem(date, chats);

        if (date === todayDate) {
            todayChats.push(chatItem);
        } else {
            previousChats.push(chatItem);
        }
    });

    if (todayHistory) {
        todayHistory.innerHTML = '';
        todayChats.forEach(item => todayHistory.appendChild(item));
    }

    if (previousHistory) {
        previousHistory.innerHTML = '';
        previousChats.forEach(item => previousHistory.appendChild(item));
    }
}

// ==================== CREATE CHAT HISTORY ITEM ====================
function createChatHistoryItem(date, chats) {
    const li = document.createElement('li');
    li.className = 'history-item';
    
    // Create main content container
    const contentContainer = document.createElement('div');
    contentContainer.className = 'history-item-content';
    
    // Format date for display
    const dateObj = new Date(date + 'T00:00:00');
    const displayDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const firstMessage = chats[0]?.user?.substring(0, 25) + (chats[0]?.user?.length > 25 ? '...' : '');
    
    contentContainer.innerHTML = `<span class="chat-title">${displayDate} - ${firstMessage}</span>`;
    
    // Create 3-dot menu button
    const menuBtn = document.createElement('button');
    menuBtn.className = 'chat-menu-btn';
    menuBtn.innerHTML = '⋯';
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleChatMenu(e, date);
    });
    
    li.appendChild(contentContainer);
    li.appendChild(menuBtn);
    
    // Click to load chat
    contentContainer.addEventListener('click', () => loadChatByDate(date));
    
    return li;
}

// ==================== TOGGLE CHAT MENU ====================
function toggleChatMenu(event, date) {
    // Remove any existing menus
    document.querySelectorAll('.chat-menu-dropdown').forEach(menu => menu.remove());
    
    const menu = document.createElement('div');
    menu.className = 'chat-menu-dropdown';
    menu.innerHTML = `
        <button class="menu-option" onclick="loadChatByDate('${date}')">
            <span>→</span> Continue Chat
        </button>
        <button class="menu-option" onclick="archiveChat('${date}')">
            <span>📦</span> Archive
        </button>
        <button class="menu-option delete" onclick="deleteChat('${date}')">
            <span>🗑️</span> Delete
        </button>
    `;
    
    document.body.appendChild(menu);
    
    // Position menu near button
    const rect = event.target.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.top = (rect.bottom + 5) + 'px';
    menu.style.left = (rect.left - 120) + 'px';
    
    // Close menu when clicking outside
    document.addEventListener('click', () => {
        menu.remove();
    }, { once: true });
}

// ==================== LOAD CHAT BY DATE ====================
function loadChatByDate(date) {
    saveTodaysChatHistory();
    currentChatDate = date;
    chatHistory = [];
    loadTodaysChatHistory();
    
    // Remove any open menus
    document.querySelectorAll('.chat-menu-dropdown').forEach(menu => menu.remove());
}

// ==================== ARCHIVE CHAT ====================
function archiveChat(date) {
    const archived = JSON.parse(localStorage.getItem('archived_chats') || '[]');
    const chatData = {
        date: date,
        messages: JSON.parse(localStorage.getItem(getChatStorageKey(date)) || '[]'),
        archivedAt: new Date().toISOString()
    };
    
    archived.push(chatData);
    localStorage.setItem('archived_chats', JSON.stringify(archived));
    
    // Delete original chat
    localStorage.removeItem(getChatStorageKey(date));
    
    populateSidebar();
    console.log('Chat archived:', date);
    
    // Remove menu
    document.querySelectorAll('.chat-menu-dropdown').forEach(menu => menu.remove());
}

// ==================== DELETE CHAT ====================
function deleteChat(date) {
    if (confirm('Are you sure you want to delete this chat? This cannot be undone.')) {
        localStorage.removeItem(getChatStorageKey(date));
        
        // If current chat is deleted, start new chat
        if (currentChatDate === date) {
            startNewChat();
        } else {
            populateSidebar();
        }
        
        console.log('Chat deleted:', date);
    }
    
    // Remove menu
    document.querySelectorAll('.chat-menu-dropdown').forEach(menu => menu.remove());
}

// ==================== LOAD TODAY'S CHAT HISTORY ====================
function loadTodaysChatHistory() {
    const storageKey = getChatStorageKey(currentChatDate);
    const savedChat = localStorage.getItem(storageKey);

    if (savedChat) {
        try {
            chatHistory = JSON.parse(savedChat);
            const chatMessages = document.getElementById('chatMessages');
            
            // Clear existing messages
            chatMessages.innerHTML = '';

            // Load messages from today's history
            chatHistory.forEach(msg => {
                // Add user message
                const userMessageDiv = document.createElement('div');
                userMessageDiv.className = 'message user-message';
                userMessageDiv.innerHTML = `
                    <div class="message-avatar">👤</div>
                    <div class="message-content">${escapeHtml(msg.user)}</div>
                `;
                chatMessages.appendChild(userMessageDiv);

                // Add coach message
                const coachMessageDiv = document.createElement('div');
                coachMessageDiv.className = 'message coach-message';
                coachMessageDiv.innerHTML = `
                    <div class="message-avatar">🤖</div>
                    <div class="message-content">${formatMessage(msg.coach)}</div>
                `;
                chatMessages.appendChild(coachMessageDiv);
            });

            // Hide suggested queries if there's chat history
            const suggestedQueries = document.querySelector('.suggested-queries');
            if (suggestedQueries && chatHistory.length > 0) {
                suggestedQueries.style.display = 'none';
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
        }
    } else {
        clearChatDisplay();
    }
}

// ==================== SAVE TODAY'S CHAT HISTORY ====================
function saveTodaysChatHistory() {
    if (chatHistory.length > 0) {
        const storageKey = getChatStorageKey(currentChatDate);
        localStorage.setItem(storageKey, JSON.stringify(chatHistory));
    }
}

// ==================== SETUP CHAT FORM ====================
function setupChatForm() {
    const chatForm = document.getElementById('chatForm');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = messageInput.value.trim();

        if (message) {
            sendMessage(message);
            messageInput.value = '';
            messageInput.focus();
        }
    });

    // Allow Enter to send (Shift+Enter for new line)
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            chatForm.dispatchEvent(new Event('submit'));
        }
    });
}

// ==================== SEND MESSAGE ====================
async function sendMessage(userMessage) {
    const chatMessages = document.getElementById('chatMessages');
    const suggestedQueries = document.getElementById('suggestedQueries');
    const loadingIndicator = document.getElementById('loadingIndicator');

    // Hide suggested queries after first message
    if (suggestedQueries && chatMessages.children.length === 1) {
        suggestedQueries.style.display = 'none';
    }

    // Add user message to chat
    const userMessageDiv = document.createElement('div');
    userMessageDiv.className = 'message user-message';
    userMessageDiv.innerHTML = `
        <div class="message-avatar">👤</div>
        <div class="message-content">${escapeHtml(userMessage)}</div>
    `;
    chatMessages.appendChild(userMessageDiv);

    // Show loading indicator
    if (loadingIndicator) {
        loadingIndicator.classList.remove('hidden');
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const response = await fetch(`${API_BASE_URL}/fitness/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                message: userMessage
            })
        });

        if (loadingIndicator) {
            loadingIndicator.classList.add('hidden');
        }

        if (response.ok) {
            const data = await response.json();
            const coachResponse = data.ai_response || 'Sorry, I could not process your request.';

            // Add coach response
            const coachMessageDiv = document.createElement('div');
            coachMessageDiv.className = 'message coach-message';
            coachMessageDiv.innerHTML = `
                <div class="message-avatar">🤖</div>
                <div class="message-content">${formatMessage(coachResponse)}</div>
            `;
            chatMessages.appendChild(coachMessageDiv);

            // Save to history with timestamp
            chatHistory.push({
                user: userMessage,
                coach: coachResponse,
                timestamp: new Date().toISOString()
            });

            // Save to localStorage by date
            const storageKey = getChatStorageKey(currentChatDate);
            localStorage.setItem(storageKey, JSON.stringify(chatHistory));

            // Update sidebar to show new chat
            populateSidebar();
        } else {
            const error = await response.json();
            const errorDiv = document.createElement('div');
            errorDiv.className = 'message coach-message';
            errorDiv.innerHTML = `
                <div class="message-avatar">⚠️</div>
                <div class="message-content">Error (${response.status}): ${error.error || error.message || 'Failed to get response'}</div>
            `;
            chatMessages.appendChild(errorDiv);
            console.error('Backend error:', error);
        }
    } catch (error) {
        if (loadingIndicator) {
            loadingIndicator.classList.add('hidden');
        }

        console.error('Chat error:', error);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'message coach-message';
        errorDiv.innerHTML = `
            <div class="message-avatar">⚠️</div>
            <div class="message-content">Network error. Please check if the server is running.</div>
        `;
        chatMessages.appendChild(errorDiv);
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// ==================== FORMAT MESSAGE ====================
function formatMessage(message) {
    // Convert markdown-like formatting to HTML
    let formatted = message
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
    
    return formatted;
}

// ==================== ESCAPE HTML ====================
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
