// ==================== SETTINGS INITIALIZATION ====================
const API_BASE_URL = 'http://localhost:5000';

document.addEventListener('DOMContentLoaded', () => {
    console.log('Settings page loaded');
    loadArchivedChats();
    setupSettingsLinks();
    setupAccountForm();
    loadAccountInfo();
});

// ==================== SETUP SETTINGS LINKS ====================
function setupSettingsLinks() {
    const links = document.querySelectorAll('.settings-link');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
        });
    });
}

// ==================== SHOW SECTION ====================
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.settings-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all links
    document.querySelectorAll('.settings-link').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }

    // Set active link
    const link = document.querySelector(`a[href="#${sectionId}"]`);
    if (link) {
        link.classList.add('active');
    }

    // Reload archived chats if that section is opened
    if (sectionId === 'archived') {
        loadArchivedChats();
    }
}

// ==================== LOAD ARCHIVED CHATS ====================
function loadArchivedChats() {
    const archivedChats = JSON.parse(localStorage.getItem('archived_chats') || '[]');
    const archiveList = document.getElementById('archivedChatsList');
    const noArchivedMessage = document.getElementById('noArchivedMessage');

    if (archivedChats.length === 0) {
        archiveList.innerHTML = '';
        noArchivedMessage.style.display = 'block';
        return;
    }

    noArchivedMessage.style.display = 'none';
    archiveList.innerHTML = '';

    archivedChats.forEach((chat, index) => {
        const item = document.createElement('div');
        item.className = 'archived-chat-item';

        const dateObj = new Date(chat.date + 'T00:00:00');
        const displayDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });

        const messageCount = chat.messages?.length || 0;
        const firstMessage = chat.messages?.[0]?.user?.substring(0, 50) || 'No messages';
        const archivedDate = new Date(chat.archivedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: '2-digit'
        });

        item.innerHTML = `
            <div class="archived-chat-info">
                <h3>📅 ${displayDate}</h3>
                <p>"${firstMessage}${firstMessage.length > 50 ? '...' : ''}"</p>
                <div class="archived-chat-meta">
                    <span>${messageCount} message${messageCount !== 1 ? 's' : ''}</span> • 
                    <span>Archived on ${archivedDate}</span>
                </div>
            </div>
            <div class="archived-chat-actions">
                <button class="btn-restore" onclick="restoreArchive(${index})">Restore</button>
                <button class="btn-delete-archived" onclick="deleteArchive(${index})">Delete</button>
            </div>
        `;

        archiveList.appendChild(item);
    });
}

// ==================== RESTORE ARCHIVED CHAT ====================
function restoreArchive(index) {
    const archivedChats = JSON.parse(localStorage.getItem('archived_chats') || '[]');
    
    if (index < 0 || index >= archivedChats.length) {
        alert('Chat not found');
        return;
    }

    const chat = archivedChats[index];
    const storageKey = `chat_day_${chat.date}`;

    // Restore to main chats
    localStorage.setItem(storageKey, JSON.stringify(chat.messages));

    // Remove from archives
    archivedChats.splice(index, 1);
    localStorage.setItem('archived_chats', JSON.stringify(archivedChats));

    console.log('Chat restored:', chat.date);
    loadArchivedChats();
    
    alert('✅ Chat restored! You can now access it from the Chat page.');
}

// ==================== DELETE ARCHIVED CHAT ====================
function deleteArchive(index) {
    if (!confirm('Are you sure you want to permanently delete this archived chat? This cannot be undone.')) {
        return;
    }

    const archivedChats = JSON.parse(localStorage.getItem('archived_chats') || '[]');
    
    if (index < 0 || index >= archivedChats.length) {
        alert('Chat not found');
        return;
    }

    const chat = archivedChats[index];
    archivedChats.splice(index, 1);
    localStorage.setItem('archived_chats', JSON.stringify(archivedChats));

    console.log('Archived chat deleted:', chat.date);
    loadArchivedChats();
}

// ==================== CLEAR ALL DATA ====================
function clearAllData() {
    if (!confirm('⚠️ This will delete ALL your chats, archived chats, and local data. This cannot be undone. Are you sure?')) {
        return;
    }

    if (!confirm('Are you really sure? Please confirm again.')) {
        return;
    }

    // Clear all chat data
    for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key.startsWith('chat_day_') || key === 'archived_chats') {
            localStorage.removeItem(key);
        }
    }

    console.log('All data cleared');
    alert('✅ All data has been cleared. You will be redirected to the chat page.');
    
    // Redirect to chat page
    window.location.href = 'chat.html';
}

// ==================== SETUP ACCOUNT FORM ====================
function setupAccountForm() {
    const form = document.getElementById('accountForm');
    if (form) {
        form.addEventListener('submit', handleAccountFormSubmit);
    }
}

// ==================== LOAD ACCOUNT INFO ====================
async function loadAccountInfo() {
    try {
        const response = await fetch(`${API_BASE_URL}/user/profile`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        if (response.ok) {
            const userData = await response.json();
            populateAccountForm(userData);
        } else {
            console.error('Failed to load account info');
        }
    } catch (error) {
        console.error('Error loading account info:', error);
    }
}

// ==================== POPULATE ACCOUNT FORM ====================
function populateAccountForm(userData) {
    document.getElementById('name').value = userData.name || '';
    document.getElementById('age').value = userData.age || '';
    document.getElementById('gender').value = userData.gender || '';
    document.getElementById('weight').value = userData.weight || '';
    document.getElementById('height').value = userData.height || '';
    document.getElementById('goal').value = userData.goal || '';
    document.getElementById('diet_preference').value = userData.diet_preference || '';
}

// ==================== HANDLE ACCOUNT FORM SUBMIT ====================
async function handleAccountFormSubmit(e) {
    e.preventDefault();

    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');
    
    // Hide messages
    successMsg.classList.add('hidden');
    errorMsg.classList.add('hidden');

    const formData = {
        name: document.getElementById('name').value,
        age: parseInt(document.getElementById('age').value) || null,
        gender: document.getElementById('gender').value,
        weight: parseFloat(document.getElementById('weight').value) || null,
        height: parseFloat(document.getElementById('height').value) || null,
        goal: document.getElementById('goal').value,
        diet_preference: document.getElementById('diet_preference').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/user/profile/update`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const result = await response.json();
            console.log('Profile updated:', result);
            
            // Show success message
            successMsg.classList.remove('hidden');
            successMsg.textContent = '✅ Profile updated successfully!';
            
            // Hide after 3 seconds
            setTimeout(() => {
                successMsg.classList.add('hidden');
            }, 3000);

            // Reload the account info
            loadAccountInfo();
        } else {
            const error = await response.json();
            throw new Error(error.error || 'Failed to update profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        errorMsg.classList.remove('hidden');
        errorMsg.textContent = `❌ Error: ${error.message}`;
        
        // Hide after 3 seconds
        setTimeout(() => {
            errorMsg.classList.add('hidden');
        }, 3000);
    }
}

// ==================== RESET ACCOUNT FORM ====================
function resetAccountForm() {
    loadAccountInfo();
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');
    successMsg.classList.add('hidden');
    errorMsg.classList.add('hidden');
}
