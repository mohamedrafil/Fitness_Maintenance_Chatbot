// ==================== DASHBOARD INITIALIZATION ====================
const API_BASE_URL = 'http://localhost:5000';

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    const userId = localStorage.getItem('user_id');
    const userName = localStorage.getItem('user_name');

    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    // Set user greeting
    const userGreeting = document.getElementById('userGreeting');
    if (userGreeting) {
        userGreeting.textContent = `Welcome, ${userName}!`;
    }

    const welcomeCard = document.getElementById('userName');
    if (welcomeCard) {
        welcomeCard.textContent = userName;
    }

    // Set motivation text based on time
    setMotivationText();

    // Load user stats
    loadUserStats();

    // Load recommendations
    loadRecommendations();

    // Setup logout button
    setupLogout();

    // Setup profile link
    setupProfileLink();
});

// ==================== SET MOTIVATION TEXT ====================
function setMotivationText() {
    const motivations = [
        "Keep pushing towards your goals! 💪",
        "Every step counts towards your fitness journey! 🏃",
        "You're doing amazing! Stay consistent! ✨",
        "Your future self will thank you! 🌟",
        "Let's make today count! 🎯"
    ];

    const randomMotivation = motivations[Math.floor(Math.random() * motivations.length)];
    const motivationElement = document.querySelector('.motivation');
    if (motivationElement) {
        motivationElement.textContent = randomMotivation;
    }
}

// ==================== LOAD USER STATS ====================
async function loadUserStats() {
    const userId = localStorage.getItem('user_id');

    try {
        const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        if (response.ok) {
            const user = await response.json();
            
            // Calculate and display BMI
            const height = user.height / 100; // Convert cm to meters
            const bmi = user.weight / (height * height);
            const bmiValue = document.getElementById('bmiValue');
            if (bmiValue) {
                bmiValue.textContent = bmi.toFixed(1);
            }

            // Set BMI category
            const bmiCategory = document.getElementById('bmiCategory');
            if (bmiCategory) {
                if (bmi < 18.5) {
                    bmiCategory.textContent = 'Underweight';
                } else if (bmi < 25) {
                    bmiCategory.textContent = 'Normal Weight';
                } else if (bmi < 30) {
                    bmiCategory.textContent = 'Overweight';
                } else {
                    bmiCategory.textContent = 'Obese';
                }
            }

            // Get last week's data
            fetchWeeklyData(userId);
        }
    } catch (error) {
        console.error('Error loading user stats:', error);
    }
}

// ==================== FETCH WEEKLY DATA ====================
async function fetchWeeklyData(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/progress/${userId}/current-week`, {
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        if (response.ok) {
            const data = await response.json();
            
            // Calculate averages for last week
            let totalSteps = 0;
            let totalWater = 0;
            let totalCalories = 0;
            let totalSleep = 0;
            let count = 0;

            if (data.metrics && data.metrics.length > 0) {
                data.metrics.forEach(metric => {
                    totalSteps += metric.steps || 0;
                    totalWater += metric.water_intake || 0;
                    totalCalories += metric.calories_burned || 0;
                    totalSleep += metric.sleep_hours || 0;
                    count++;
                });

                if (count > 0) {
                    document.getElementById('stepsValue').textContent = (totalSteps / count).toFixed(0);
                    document.getElementById('waterValue').textContent = (totalWater / count).toFixed(1) + ' L';
                    document.getElementById('sleepValue').textContent = (totalSleep / count).toFixed(1) + ' hrs';
                }
            }
        }
    } catch (error) {
        console.error('Error fetching weekly data:', error);
    }
}

// ==================== LOAD RECOMMENDATIONS ====================
function loadRecommendations() {
    const workouts = [
        "💪 30-minute full-body workout focusing on strength training",
        "🏃 5km run or 30-minute cardio session",
        "🧘 45-minute yoga and stretching routine",
        "🚴 45-minute cycling or elliptical workout",
        "⚡ 20-minute HIIT circuit training"
    ];

    const meals = [
        "🥗 Grilled chicken salad with quinoa and olive oil dressing",
        "🍣 Salmon with brown rice and steamed broccoli",
        "🥜 Protein smoothie bowl with nuts and berries",
        "🍝 Whole wheat pasta with lean ground turkey",
        "🥑 Avocado toast with egg whites and tomatoes"
    ];

    const goals = [
        "Complete 50,000 steps this week",
        "Drink 2 liters of water daily",
        "Complete 4 workouts this week",
        "Get 8 hours of sleep each night",
        "Burn 2,000 calories through exercise"
    ];

    document.getElementById('nextWorkout').textContent = 
        workouts[Math.floor(Math.random() * workouts.length)];
    
    document.getElementById('mealSuggestion').textContent = 
        meals[Math.floor(Math.random() * meals.length)];
    
    document.getElementById('weeklyGoal').textContent = 
        goals[Math.floor(Math.random() * goals.length)];
}

// ==================== SETUP LOGOUT ====================
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user_id');
            localStorage.removeItem('user_name');
            localStorage.removeItem('token');
            window.location.href = 'index.html';
        });
    }
}

// ==================== SETUP PROFILE LINK ====================
function setupProfileLink() {
    const profileLink = document.getElementById('profileLink');
    if (profileLink) {
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            openEditProfileModal();
        });
    }

    // Setup form submission
    const editProfileForm = document.getElementById('editProfileForm');
    if (editProfileForm) {
        editProfileForm.addEventListener('submit', handleProfileFormSubmit);
    }

    // Close modal on outside click
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeEditProfileModal();
            }
        });
    }
}

// ==================== OPEN EDIT PROFILE MODAL ====================
async function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.classList.add('active');
        await loadProfileData();
    }
}

// ==================== CLOSE EDIT PROFILE MODAL ====================
function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.classList.remove('active');
        clearProfileMessage();
    }
}

// ==================== LOAD PROFILE DATA ====================
async function loadProfileData() {
    try {
        const response = await fetch(`${API_BASE_URL}/user/profile`, {
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        if (response.ok) {
            const userData = await response.json();
            populateProfileForm(userData);
        } else {
            showProfileMessage('Error loading profile data', 'error');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showProfileMessage('Error loading profile data', 'error');
    }
}

// ==================== POPULATE PROFILE FORM ====================
function populateProfileForm(userData) {
    document.getElementById('profileName').value = userData.name || '';
    document.getElementById('profileAge').value = userData.age || '';
    document.getElementById('profileGender').value = userData.gender || '';
    document.getElementById('profileEmail').value = userData.email || '';
    document.getElementById('profileWeight').value = userData.weight || '';
    document.getElementById('profileHeight').value = userData.height || '';
    document.getElementById('profileGoal').value = userData.goal || '';
    document.getElementById('profileDiet').value = userData.diet_preference || '';
}

// ==================== HANDLE PROFILE FORM SUBMIT ====================
async function handleProfileFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('profileName').value,
        age: parseInt(document.getElementById('profileAge').value) || null,
        gender: document.getElementById('profileGender').value,
        weight: parseFloat(document.getElementById('profileWeight').value) || null,
        height: parseFloat(document.getElementById('profileHeight').value) || null,
        goal: document.getElementById('profileGoal').value,
        diet_preference: document.getElementById('profileDiet').value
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
            showProfileMessage('✅ Profile updated successfully!', 'success');
            
            // Update dashboard display
            const userName = document.getElementById('profileName').value;
            localStorage.setItem('user_name', userName);
            const userGreeting = document.getElementById('userGreeting');
            if (userGreeting) {
                userGreeting.textContent = `Welcome, ${userName}!`;
            }
            const welcomeName = document.getElementById('userName');
            if (welcomeName) {
                welcomeName.textContent = userName;
            }

            // Reload stats to reflect any changes
            setTimeout(() => {
                loadUserStats();
            }, 1000);

            setTimeout(() => {
                closeEditProfileModal();
            }, 2000);
        } else {
            const error = await response.json();
            showProfileMessage(error.message || 'Error updating profile', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showProfileMessage('Error updating profile. Please try again.', 'error');
    }
}

// ==================== RESET PROFILE FORM ====================
async function resetProfileForm() {
    await loadProfileData();
    clearProfileMessage();
}

// ==================== SHOW PROFILE MESSAGE ====================
function showProfileMessage(message, type) {
    const messageElement = document.getElementById('profileMessage');
    if (messageElement) {
        messageElement.textContent = message;
        messageElement.className = `profile-message ${type}`;
    }
}

// ==================== CLEAR PROFILE MESSAGE ====================
function clearProfileMessage() {
    const messageElement = document.getElementById('profileMessage');
    if (messageElement) {
        messageElement.textContent = '';
        messageElement.className = 'profile-message';
    }
}
