// ==================== PROGRESS PAGE INITIALIZATION ====================
const API_BASE_URL = 'http://localhost:5000';
let currentWeek = 0;
let weeklyMetrics = {};
let charts = {};
let selectedDay = null;

// Days of week
const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const fullDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Check authentication on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Progress page loaded');

    console.log('User authenticated, setting up page');

    // Setup event listeners
    setupWeekNavigation();
    setupDayButtons();
    setupMetricsForm();

    // Load initial data
    console.log('Loading initial week data...');
    loadWeekData();
});

// ==================== SETUP WEEK NAVIGATION ====================
function setupWeekNavigation() {
    document.getElementById('prevWeek').addEventListener('click', () => {
        currentWeek--;
        loadWeekData();
    });

    document.getElementById('nextWeek').addEventListener('click', () => {
        currentWeek++;
        loadWeekData();
    });
}

// ==================== SETUP DAY BUTTONS ====================
function setupDayButtons() {
    const dayButtons = document.getElementById('dayButtons');
    
    daysOfWeek.forEach((day, index) => {
        const btn = document.createElement('button');
        btn.className = 'day-btn';
        btn.textContent = day;
        btn.addEventListener('click', () => selectDay(index));
        dayButtons.appendChild(btn);
    });

    // Select today's day by default
    const today = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1; // Adjust for Monday start
    selectDay(today);
}

// ==================== SELECT DAY ====================
function selectDay(dayIndex) {
    // Update selected button
    document.querySelectorAll('.day-btn').forEach((btn, index) => {
        if (index === dayIndex) {
            btn.classList.add('selected');
        } else {
            btn.classList.remove('selected');
        }
    });

    selectedDay = dayIndex;

    // Update label
    const label = document.getElementById('selectedDayLabel');
    label.textContent = `Log metrics for ${fullDays[dayIndex]}`;

    // Load existing data for this day
    const dayKey = fullDays[dayIndex].toLowerCase();
    const dayData = weeklyMetrics[dayKey] || {};

    document.getElementById('steps').value = dayData.steps || '';
    document.getElementById('water').value = dayData.water_intake || '';
    document.getElementById('calories').value = dayData.calories_burned || '';
    document.getElementById('sleep').value = dayData.sleep_hours || '';
}

// ==================== SETUP METRICS FORM ====================
function setupMetricsForm() {
    document.getElementById('saveMetrics').addEventListener('click', saveMetrics);
}

// ==================== SAVE METRICS ====================
async function saveMetrics() {
    const userId = 1;  // Use default user (no authentication)
    console.log('Save Metrics - User ID:', userId);
    
    if (selectedDay === null) {
        alert('Please select a day first');
        return;
    }

    const dayKey = fullDays[selectedDay].toLowerCase();

    const metrics = {
        steps: parseInt(document.getElementById('steps').value) || 0,
        water_intake: parseFloat(document.getElementById('water').value) || 0,
        calories_burned: parseInt(document.getElementById('calories').value) || 0,
        sleep_hours: parseFloat(document.getElementById('sleep').value) || 0,
        date: getDateForDay(selectedDay).toISOString().split('T')[0]
    };

    console.log('Metrics to save:', metrics);
    console.log('Sending to:', `${API_BASE_URL}/progress/add`);

    try {
        const payload = {
            ...metrics,
            progress_note: document.getElementById('notes') ? document.getElementById('notes').value : ''
        };
        
        console.log('Payload:', payload);

        const response = await fetch(`${API_BASE_URL}/progress/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(payload)
        });

        console.log('Response status:', response.status);

        if (response.ok) {
            const result = await response.json();
            console.log('Success response:', result);
            
            // Update local data
            weeklyMetrics[dayKey] = result.progress || metrics;
            
            // Clear form inputs
            document.getElementById('steps').value = '';
            document.getElementById('water').value = '';
            document.getElementById('calories').value = '';
            document.getElementById('sleep').value = '';
            if (document.getElementById('notes')) {
                document.getElementById('notes').value = '';
            }
            
            // Show success message
            alert('Metrics saved successfully! 🎉');
            
            // Refresh charts
            updateCharts();
            updateSummary();
        } else {
            const errorData = await response.json();
            console.error('Error response:', errorData);
            alert('Failed to save metrics: ' + (errorData.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error saving metrics:', error);
        alert('Error saving metrics: ' + error.message);
    }
}

// ==================== LOAD WEEK DATA ====================
async function loadWeekData() {
    const userId = 1;  // Use default user (no authentication)
    console.log('Loading week data for user:', userId, 'week:', currentWeek);
    
    // Update week display
    updateWeekDisplay();

    try {
        const endpoint = `${API_BASE_URL}/progress/${userId}/current-week`;
        console.log('Fetching from:', endpoint);
        
        const response = await fetch(endpoint, {
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'
        });

        console.log('Response status:', response.status);

        if (response.ok) {
            const data = await response.json();
            console.log('Week data received:', data);
            
            // Process metrics for the current week
            weeklyMetrics = {};
            if (data.metrics && Array.isArray(data.metrics)) {
                console.log('Processing', data.metrics.length, 'metrics');
                data.metrics.forEach(metric => {
                    const date = new Date(metric.date);
                    const dayIndex = date.getDay() === 0 ? 6 : date.getDay() - 1;
                    const dayKey = fullDays[dayIndex].toLowerCase();
                    
                    console.log(`Processing metric for ${dayKey}:`, metric);
                    weeklyMetrics[dayKey] = metric;
                });
            } else {
                console.warn('No metrics in response or wrong format');
            }

            // Update charts
            console.log('Updating charts with metrics:', weeklyMetrics);
            updateCharts();
            updateSummary();
        } else {
            const errorData = await response.json();
            console.error('Error loading week data:', response.status, errorData);
        }
    } catch (error) {
        console.error('Error loading week data:', error);
    }
}

// ==================== UPDATE WEEK DISPLAY ====================
function updateWeekDisplay() {
    const weekDisplay = document.getElementById('weekDisplay');
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay() + (currentWeek * 7));

    if (currentWeek === 0) {
        weekDisplay.textContent = 'This Week';
    } else if (currentWeek === 1) {
        weekDisplay.textContent = 'Next Week';
    } else if (currentWeek === -1) {
        weekDisplay.textContent = 'Last Week';
    } else {
        const endDate = new Date(weekStart);
        endDate.setDate(weekStart.getDate() + 6);
        weekDisplay.textContent = `${weekStart.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
    }
}

// ==================== GET DATE FOR DAY ====================
function getDateForDay(dayIndex) {
    const today = new Date();
    const dayOfWeek = today.getDay() === 0 ? 6 : today.getDay() - 1;
    const diff = dayIndex - dayOfWeek;
    
    const date = new Date(today);
    date.setDate(today.getDate() + diff + (currentWeek * 7));
    return date;
}

// ==================== UPDATE CHARTS ====================
function updateCharts() {
    console.log('Updating charts with weeklyMetrics:', weeklyMetrics);
    
    const data = {
        steps: [],
        water: [],
        calories: [],
        sleep: []
    };

    daysOfWeek.forEach((day, index) => {
        const dayKey = fullDays[index].toLowerCase();
        const metrics = weeklyMetrics[dayKey] || {};
        
        data.steps.push(metrics.steps || 0);
        data.water.push(metrics.water_intake || 0);
        data.calories.push(metrics.calories_burned || 0);
        data.sleep.push(metrics.sleep_hours || 0);
    });

    console.log('Chart data prepared:', data);

    // Steps Chart
    createOrUpdateChart('stepsChart', {
        labels: daysOfWeek,
        datasets: [{
            label: 'Steps',
            data: data.steps,
            borderColor: '#FF6B6B',
            backgroundColor: 'rgba(255, 107, 107, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    }, 'Steps');

    // Water Chart
    createOrUpdateChart('waterChart', {
        labels: daysOfWeek,
        datasets: [{
            label: 'Water (L)',
            data: data.water,
            borderColor: '#4ECDC4',
            backgroundColor: 'rgba(78, 205, 196, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    }, 'Water Intake');

    // Calories Chart
    createOrUpdateChart('caloriesChart', {
        labels: daysOfWeek,
        datasets: [{
            label: 'Calories Burned',
            data: data.calories,
            borderColor: '#FFA502',
            backgroundColor: 'rgba(255, 165, 2, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    }, 'Calories');

    // Sleep Chart
    createOrUpdateChart('sleepChart', {
        labels: daysOfWeek,
        datasets: [{
            label: 'Sleep (hours)',
            data: data.sleep,
            borderColor: '#9B59B6',
            backgroundColor: 'rgba(155, 89, 182, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    }, 'Sleep');
}

// ==================== CREATE OR UPDATE CHART ====================
function createOrUpdateChart(canvasId, chartData, title) {
    console.log(`Updating chart: ${canvasId}`, chartData);
    
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (charts[canvasId]) {
        charts[canvasId].data = chartData;
        charts[canvasId].update();
        console.log(`Chart ${canvasId} updated`);
    } else {
        charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        console.log(`Chart ${canvasId} created`);
    }
}

// ==================== UPDATE SUMMARY ====================
function updateSummary() {
    const data = {
        steps: [],
        water: [],
        calories: [],
        sleep: []
    };

    daysOfWeek.forEach((day, index) => {
        const dayKey = fullDays[index].toLowerCase();
        const metrics = weeklyMetrics[dayKey] || {};
        
        if (metrics.steps) data.steps.push(metrics.steps);
        if (metrics.water_intake) data.water.push(metrics.water_intake);
        if (metrics.calories_burned) data.calories.push(metrics.calories_burned);
        if (metrics.sleep_hours) data.sleep.push(metrics.sleep_hours);
    });

    // Calculate effort level
    let effortScore = 0;
    if (data.steps.length > 0) {
        const avgSteps = data.steps.reduce((a, b) => a + b) / data.steps.length;
        if (avgSteps > 10000) effortScore += 2;
        else if (avgSteps > 5000) effortScore += 1;
    }

    if (data.calories.length > 0) {
        const avgCalories = data.calories.reduce((a, b) => a + b) / data.calories.length;
        if (avgCalories > 500) effortScore += 2;
        else if (avgCalories > 200) effortScore += 1;
    }

    let effortText = 'Keep it up!';
    if (effortScore >= 4) effortText = '🔥 Amazing effort this week!';
    else if (effortScore >= 2) effortText = '💪 Great job! You\'re on track!';
    else if (effortScore > 0) effortText = '✨ Good start! Keep going!';
    else effortText = '📊 Start logging your metrics to track progress!';

    document.getElementById('effortLevel').textContent = effortText;

    // Goals progress with overall progress display
    let goalsMet = 0;
    let totalGoals = 3;

    // Steps goal
    if (data.steps.length > 0) {
        const avgSteps = data.steps.reduce((a, b) => a + b) / data.steps.length;
        if (avgSteps >= 10000) {
            goalsMet++;
        }
    }

    // Sleep goal
    if (data.sleep.length > 0) {
        const avgSleep = data.sleep.reduce((a, b) => a + b) / data.sleep.length;
        if (avgSleep >= 7) {
            goalsMet++;
        }
    }

    // Hydration goal
    if (data.water.length > 0) {
        const avgWater = data.water.reduce((a, b) => a + b) / data.water.length;
        if (avgWater >= 8) {
            goalsMet++;
        }
    }

    // Update progress bar and percentage
    const progressPercent = Math.round((goalsMet / totalGoals) * 100);
    document.getElementById('progressPercent').textContent = progressPercent + '%';
    document.getElementById('progressFill').style.width = progressPercent + '%';

    // Update goals message
    let goalsMessage = '';
    if (progressPercent === 100) {
        goalsMessage = '🎉 Perfect! All goals on track!';
    } else if (progressPercent >= 67) {
        goalsMessage = '💪 Great progress! Almost there!';
    } else if (progressPercent >= 34) {
        goalsMessage = '🚀 You\'re making progress! Keep it up!';
    } else {
        goalsMessage = '📊 Keep logging to improve your goals!';
    }

    document.getElementById('goalsProgress').textContent = goalsMessage;

    // Coach tips
    const tips = [
        '💧 Stay hydrated! Aim for at least 2 liters of water daily.',
        '😴 Get 7-9 hours of quality sleep for better recovery.',
        '🚶 Try to hit 10,000 steps daily for optimal health.',
        '⚡ Combine cardio and strength training for best results.',
        '🥗 Fuel your body with nutritious whole foods.',
        '🔄 Consistency beats perfection - keep showing up!'
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    document.getElementById('coachTip').textContent = randomTip;
}
