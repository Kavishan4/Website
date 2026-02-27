// Initialize Lucide icons
lucide.createIcons();

// Elements
const body = document.body;
const moodOverlay = document.getElementById('mood-overlay');
const appContainer = document.getElementById('app');
const changeMoodBtn = document.getElementById('change-mood-btn');
const moodBtns = document.querySelectorAll('.mood-btn');
const currentMoodText = document.getElementById('current-mood-text');
const greetingEl = document.getElementById('greeting');
const suggestionTextEl = document.getElementById('suggestion-text');

// Task Elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCountEl = document.getElementById('task-count');

// State
let currentMood = null;
let tasks = JSON.parse(localStorage.getItem('moodTasks')) || [];

// Smart Suggestion Logic
const suggestions = {
    angry: {
        morning: "Focus on short, highly structured tasks isolated from distractions to channel your energy and reduce immediate stress.",
        afternoon: "Tackle a task that requires critical thinking or physical movement. Take frequent short breaks to reset.",
        night: "Step away from heavy work. Prepare your workspace for tomorrow or do a light organizational task."
    },
    stressed: {
        morning: "Start with one small, easily achievable win to build momentum and calm your mind.",
        afternoon: "Break down your next large project into tiny steps. Just focus on the very first sub-task.",
        night: "Switch to passive tasks like reviewing notes or reading. Avoid starting complex new assignments."
    },
    tired: {
        morning: "Ease into the day with low-effort administrative tasks like replying to emails or organizing folders.",
        afternoon: "Focus on repetitive or familiar tasks that don't require heavy cognitive load.",
        night: "Just do a quick 5-minute review of what you accomplished today and what's next. Prioritize rest."
    },
    sad: {
        morning: "Set extremely small goals today. Complete one minor task and consider that a success.",
        afternoon: "Work on a task you genuinely enjoy or find comforting. Avoid overly frustrating roadblocks.",
        night: "Focus on self-care oriented tasks. Tidy your desk or organize your planner for a fresh start."
    },
    calm: {
        morning: "Great headspace for planning out your week or tackling a steady continuous piece of work.",
        afternoon: "You have excellent stability right now. Focus on lengthy reading or writing tasks without rushing.",
        night: "Review your schedule for tomorrow and do some light prep work to maintain this peaceful state."
    },
    happy: {
        morning: "Harness this positivity! Start your most intimidating or creative task of the day.",
        afternoon: "Perfect time for collaborative work, brainstorming, or reaching out to classmates/colleagues.",
        night: "Reflect on a creative side-project or brainstorm new ideas. Your mind is open and receptive."
    },
    motivated: {
        morning: "Tackle your biggest, hardest task immediately. 'Eat the frog' while your drive is high.",
        afternoon: "Push through challenging problems that you normally procrastinate on.",
        night: "Outline an ambitious project or set up the foundation for a heavy workday tomorrow."
    },
    focused: {
        morning: "Dive into deep work. Silence notifications and work on complex problem-solving or coding.",
        afternoon: "Maintain the flow state. Keep working on tasks that require high concentration and zero distractions.",
        night: "Wrap up complex logic or synthesize your notes. Avoid multitasking."
    }
};

// Functions

function getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 18) return 'afternoon';
    return 'night';
}

function updateGreeting() {
    const timeOfDay = getTimeOfDay();
    const greetings = {
        morning: "Good morning",
        afternoon: "Good afternoon",
        night: "Good evening"
    };
    greetingEl.textContent = `${greetings[timeOfDay]}, what's your focus?`;
}

function setMood(mood) {
    currentMood = mood;
    body.setAttribute('data-mood', mood);

    // Capitalize first letter
    const moodCapitalized = mood.charAt(0).toUpperCase() + mood.slice(1);
    currentMoodText.textContent = moodCapitalized;

    // Update suggestions
    const timeOfDay = getTimeOfDay();
    suggestionTextEl.textContent = suggestions[mood][timeOfDay];

    // Hide Modal, Show App
    moodOverlay.classList.remove('active');
    appContainer.classList.remove('hidden');
}

// Event Listeners for Mood
moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const mood = btn.getAttribute('data-mood');
        setMood(mood);
    });
});

changeMoodBtn.addEventListener('click', () => {
    moodOverlay.classList.add('active');
    appContainer.classList.add('hidden');
});


// Task Management Logic

function saveTasks() {
    localStorage.setItem('moodTasks', JSON.stringify(tasks));
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="task-content">
                    <button class="checkbox-btn" onclick="toggleTask(${task.id})" aria-label="Toggle task">
                        <i data-lucide="check"></i>
                    </button>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" onclick="deleteTask(${task.id})" aria-label="Delete task">
                    <i data-lucide="trash-2"></i>
                </button>
            `;
            taskList.appendChild(li);
        });

        // Re-initialize icons for dynamically added elements
        lucide.createIcons();
    }

    updateTaskCount();
}

function updateTaskCount() {
    const remaining = tasks.filter(t => !t.completed).length;
    taskCountEl.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} remaining`;
}

function addTask(text) {
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };
    tasks.unshift(newTask); // Add to top
    saveTasks();
}

// Attach these to window so inline onclick works
window.toggleTask = function (id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
    }
}

window.deleteTask = function (id) {
    // Add slide out animation before removing
    const btn = event.currentTarget;
    const item = btn.closest('.task-item');
    item.style.animation = 'slideOut 0.3s ease forwards';

    setTimeout(() => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
    }, 300);
}

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text) {
        addTask(text);
        taskInput.value = '';
    }
});

// Helper to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Initial Setup
updateGreeting();
renderTasks();

// Set interval to update greeting
setInterval(updateGreeting, 60000);
