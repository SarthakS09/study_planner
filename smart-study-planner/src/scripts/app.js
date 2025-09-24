// Main JavaScript file for the Smart Study Planner application

// Function to initialize the application
function init() {
    loadGoals();
    setupEventListeners();
    updateTimeline();
    updateReminders();
    setFooterYear();
    requestNotificationPermission();
}

// Function to set up event listeners for user interactions
function setupEventListeners() {
    document.getElementById('goal-form').addEventListener('submit', addGoal);
}

// Function to add a new study goal
function addGoal(event) {
    event.preventDefault();
    const goalInput = document.getElementById('goal-input');
    const deadlineInput = document.getElementById('goal-deadline');
    const goal = goalInput.value.trim();
    const deadline = deadlineInput.value;
    
    // Clear any previous error messages
    clearErrorMessages();
    
    // Validation
    if (!goal) {
        showError('goal-input', 'Please enter a study goal');
        return;
    }
    
    if (goal.length < 3) {
        showError('goal-input', 'Goal must be at least 3 characters long');
        return;
    }
    
    if (!deadline) {
        showError('goal-deadline', 'Please select a deadline');
        return;
    }
    
    // Check if deadline is in the past
    const selectedDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        showError('goal-deadline', 'Deadline cannot be in the past');
        return;
    }
    
    try {
        const goals = getGoalsFromStorage();
        const newGoal = {
            id: Date.now(),
            goal: goal,
            deadline: deadline,
            completed: false,
            createdAt: new Date().toISOString()
        };
        goals.push(newGoal);
        saveGoalsToStorage(goals);
        goalInput.value = '';
        deadlineInput.value = '';
        loadGoals();
        updateTimeline();
        updateReminders();
        showSuccess('Goal added successfully!');
    } catch (error) {
        showError('goal-form', 'Failed to save goal. Please try again.');
        console.error('Error saving goal:', error);
    }
}

// Function to load goals from local storage and display them
function loadGoals() {
    const goals = getGoalsFromStorage();
    const goalsList = document.getElementById('goals');
    goalsList.innerHTML = '';

    goals.forEach((goal, index) => {
        const goalItem = document.createElement('li');
        goalItem.className = `goal-item ${goal.completed ? 'completed' : ''}`;
        
        const goalContent = document.createElement('div');
        goalContent.className = 'goal-content';
        goalContent.innerHTML = `
            <h3>${goal.goal}</h3>
            <p>Deadline: ${new Date(goal.deadline).toLocaleDateString()}</p>
            <p>Status: ${goal.completed ? 'Completed' : 'In Progress'}</p>
        `;
        
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'goal-buttons';
        
        if (!goal.completed) {
            const completeButton = document.createElement('button');
            completeButton.textContent = 'Complete';
            completeButton.className = 'complete-btn';
            completeButton.onclick = () => completeGoal(index);
            buttonContainer.appendChild(completeButton);
        }
        
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';
        deleteButton.onclick = () => deleteGoal(index);
        buttonContainer.appendChild(deleteButton);
        
        goalItem.appendChild(goalContent);
        goalItem.appendChild(buttonContainer);
        goalsList.appendChild(goalItem);
    });
}

// Function to mark a goal as completed
function completeGoal(index) {
    const goals = getGoalsFromStorage();
    goals[index].completed = true;
    goals[index].completedAt = new Date().toISOString();
    saveGoalsToStorage(goals);
    loadGoals();
    updateTimeline();
    updateReminders();
}

// Function to delete a goal
function deleteGoal(index) {
    if (confirm('Are you sure you want to delete this goal?')) {
        const goals = getGoalsFromStorage();
        goals.splice(index, 1);
        saveGoalsToStorage(goals);
        loadGoals();
        updateTimeline();
        updateReminders();
    }
}

// Function to get goals from local storage
function getGoalsFromStorage() {
    const goals = localStorage.getItem('studyGoals');
    return goals ? JSON.parse(goals) : [];
}

// Function to save goals to local storage
function saveGoalsToStorage(goals) {
    localStorage.setItem('studyGoals', JSON.stringify(goals));
}

// Function to update timeline
function updateTimeline() {
    const goals = getGoalsFromStorage();
    const timelineContainer = document.getElementById('timeline-container');
    timelineContainer.innerHTML = '';
    
    // Sort goals by deadline
    const sortedGoals = goals.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    
    sortedGoals.forEach(goal => {
        const timelineItem = document.createElement('div');
        timelineItem.className = `timeline-item ${goal.completed ? 'completed' : ''}`;
        
        const daysUntilDeadline = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
        const statusText = goal.completed ? 'Completed' : 
                          daysUntilDeadline < 0 ? 'Overdue' :
                          daysUntilDeadline === 0 ? 'Due Today' :
                          `${daysUntilDeadline} days remaining`;
        
        timelineItem.innerHTML = `
            <h3>${goal.goal}</h3>
            <p>Deadline: ${new Date(goal.deadline).toLocaleDateString()}</p>
            <p class="status ${goal.completed ? 'completed' : daysUntilDeadline <= 3 ? 'urgent' : ''}">${statusText}</p>
        `;
        
        timelineContainer.appendChild(timelineItem);
    });
}

// Function to update reminders
function updateReminders() {
    const goals = getGoalsFromStorage();
    const reminderList = document.getElementById('reminder-list');
    reminderList.innerHTML = '';
    
    const today = new Date();
    const upcomingGoals = goals.filter(goal => {
        if (goal.completed) return false;
        const deadline = new Date(goal.deadline);
        const daysUntil = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
        return daysUntil <= 7 && daysUntil >= 0; // Show reminders for goals due within a week
    });
    
    if (upcomingGoals.length === 0) {
        reminderList.innerHTML = '<li>No upcoming deadlines</li>';
        return;
    }
    
    const notifiedToday = getNotifiedToday();

    upcomingGoals.forEach(goal => {
        const reminderItem = document.createElement('li');
        const deadline = new Date(goal.deadline);
        const daysUntil = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
        
        let urgencyClass = '';
        let reminderText = '';
        
        if (daysUntil === 0) {
            urgencyClass = 'urgent';
            reminderText = 'Due Today!';
        } else if (daysUntil <= 3) {
            urgencyClass = 'warning';
            reminderText = `Due in ${daysUntil} day${daysUntil > 1 ? 's' : ''}`;
        } else {
            urgencyClass = 'info';
            reminderText = `Due in ${daysUntil} days`;
        }
        
        reminderItem.className = `reminder-item ${urgencyClass}`;
        reminderItem.innerHTML = `
            <strong>${goal.goal}</strong>
            <span class="reminder-text">${reminderText}</span>
        `;
        
        reminderList.appendChild(reminderItem);

        // Send browser notification for urgent items (Due Today or within 1 day)
        if ((daysUntil === 0 || daysUntil === 1) && !notifiedToday.has(goal.id)) {
            sendNotification(
                'Upcoming Study Goal',
                `${goal.goal} is ${daysUntil === 0 ? 'due today' : 'due tomorrow'}!`
            );
            markNotifiedToday(goal.id);
        }
    });
}

// Error handling functions
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    // Add error styling to input
    if (element.tagName === 'INPUT') {
        element.style.borderColor = '#dc3545';
        element.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.1)';
    }
    
    // Insert error message after the element
    element.parentNode.insertBefore(errorDiv, element.nextSibling);
    
    // Remove error after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
            if (element.tagName === 'INPUT') {
                element.style.borderColor = '';
                element.style.boxShadow = '';
            }
        }
    }, 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    // Insert at the top of the main content
    const main = document.querySelector('main');
    main.insertBefore(successDiv, main.firstChild);
    
    // Remove success message after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.parentNode.removeChild(successDiv);
        }
    }, 3000);
}

function clearErrorMessages() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(error => {
        if (error.parentNode) {
            error.parentNode.removeChild(error);
        }
    });
    
    // Reset input styling
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.style.borderColor = '';
        input.style.boxShadow = '';
    });
}

// Utilities: Footer year and Notifications
function setFooterYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

function requestNotificationPermission() {
    if (!('Notification' in window)) return; // Not supported
    if (Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
    }
}

function sendNotification(title, body) {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
        try {
            new Notification(title, { body });
        } catch (e) {
            // Some browsers may block without user gesture
            console.warn('Notification failed:', e);
        }
    }
}

function getNotifiedToday() {
    const key = getNotifyKey();
    const raw = localStorage.getItem(key);
    try {
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(parsed);
    } catch {
        return new Set();
    }
}

function markNotifiedToday(goalId) {
    const key = getNotifyKey();
    const current = getNotifiedToday();
    current.add(goalId);
    localStorage.setItem(key, JSON.stringify(Array.from(current)));
}

function getNotifyKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `notifiedGoals_${y}-${m}-${day}`;
}

// Initialize the application on page load
document.addEventListener('DOMContentLoaded', init);