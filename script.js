

let tasks = [];
let currentView = 'all';

// ========================================
// DOM ELEMENTS
// ========================================

const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskListContainer = document.getElementById('taskListContainer');
const viewTitle = document.getElementById('viewTitle');
const viewSubtitle = document.getElementById('viewSubtitle');

// Navigation
const navAll = document.getElementById('navAll');
const navPending = document.getElementById('navPending');
const navCompleted = document.getElementById('navCompleted');
const navItems = document.querySelectorAll('.nav-item');

// Stats
const statTotal = document.getElementById('statTotal');
const statPending = document.getElementById('statPending');
const statCompleted = document.getElementById('statCompleted');

// Badges
const badgeAll = document.getElementById('badgeAll');
const badgePending = document.getElementById('badgePending');
const badgeCompleted = document.getElementById('badgeCompleted');

// Mobile menu
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const sidebar = document.getElementById('sidebar');

// ========================================
// INITIALIZATION
// ========================================

/**
 * Initialize the application
 */
function init() {
    loadTasksFromStorage();
    setupEventListeners();
    updateAllStats();
    renderTasks();
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Add task
    addTaskBtn.addEventListener('click', handleAddTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAddTask();
    });

    // Navigation
    navAll.addEventListener('click', () => switchView('all'));
    navPending.addEventListener('click', () => switchView('pending'));
    navCompleted.addEventListener('click', () => switchView('completed'));

    // Mobile menu toggle
    mobileMenuToggle.addEventListener('click', toggleMobileMenu);

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
}

// ========================================
// TASK MANAGEMENT
// ========================================

/**
 * Handle adding a new task
 */
function handleAddTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        // Visual feedback for empty input
        taskInput.style.borderColor = '#c53030';
        taskInput.style.background = '#fff5f5';
        setTimeout(() => {
            taskInput.style.borderColor = '';
            taskInput.style.background = '';
        }, 500);
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    taskInput.value = '';

    // Success feedback
    taskInput.style.borderColor = '#48bb78';
    taskInput.style.background = '#f0fff4';
    setTimeout(() => {
        taskInput.style.borderColor = '';
        taskInput.style.background = '';
    }, 300);

    saveTasksToStorage();
    updateAllStats();
    renderTasks();
}

/**
 * Toggle task completion
 */
function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        
        // Find the task element and add completion animation
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            if (task.completed) {
                taskElement.style.animation = 'none';
                setTimeout(() => {
                    taskElement.style.animation = '';
                    taskElement.classList.add('completed');
                }, 10);
            } else {
                taskElement.classList.remove('completed');
            }
        }

        saveTasksToStorage();
        updateAllStats();
        
        // Delayed re-render if view needs filtering
        if (currentView !== 'all') {
            setTimeout(() => renderTasks(), 300);
        }
    }
}

/**
 * Delete a task
 */
function deleteTask(taskId) {
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    
    if (taskElement) {
        // Fade out animation
        taskElement.style.animation = 'fadeOut 0.3s ease';
        
        setTimeout(() => {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasksToStorage();
            updateAllStats();
            renderTasks();
        }, 300);
    } else {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasksToStorage();
        updateAllStats();
        renderTasks();
    }
}

// ========================================
// NAVIGATION & VIEW SWITCHING
// ========================================

/**
 * Switch between views with transition
 */
function switchView(view) {
    if (currentView === view) return;

    // Add fade-out animation
    const section = document.querySelector('.task-list-section');
    section.classList.add('fade-out');

    setTimeout(() => {
        currentView = view;
        
        // Update active nav item
        navItems.forEach(item => {
            if (item.dataset.view === view) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Update view title and subtitle
        updateViewHeader();

        // Remove fade-out and render
        section.classList.remove('fade-out');
        renderTasks();

        // Close mobile menu
        sidebar.classList.remove('active');
    }, 200);
}

/**
 * Update view header based on current view
 */
function updateViewHeader() {
    const headers = {
        all: {
            title: 'All Tasks',
            subtitle: 'Manage all your tasks in one place'
        },
        pending: {
            title: 'Pending Tasks',
            subtitle: 'Tasks that need your attention'
        },
        completed: {
            title: 'Completed Tasks',
            subtitle: 'Well done! Keep up the great work'
        }
    };

    const header = headers[currentView];
    viewTitle.textContent = header.title;
    viewSubtitle.textContent = header.subtitle;
}

/**
 * Get filtered tasks based on current view
 */
function getFilteredTasks() {
    switch (currentView) {
        case 'pending':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        case 'all':
        default:
            return tasks;
    }
}

// ========================================
// RENDERING
// ========================================

/**
 * Render all tasks
 */
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    taskListContainer.innerHTML = '';

    if (filteredTasks.length === 0) {
        renderEmptyState();
        return;
    }

    const taskList = document.createElement('ul');
    taskList.className = 'task-list';

    filteredTasks.forEach((task, index) => {
        const taskItem = createTaskElement(task, index);
        taskList.appendChild(taskItem);
    });

    taskListContainer.appendChild(taskList);
}

/**
 * Create a task element
 */
function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.taskId = task.id;
    li.style.animationDelay = `${index * 0.05}s`;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    // Task text
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(deleteBtn);

    return li;
}

/**
 * Render empty state
 */
function renderEmptyState() {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';

    const states = {
        all: {
            icon: '📋',
            text: 'No tasks yet. Start by adding your first task!'
        },
        pending: {
            icon: '✅',
            text: 'All caught up! No pending tasks.'
        },
        completed: {
            icon: '🎯',
            text: 'No completed tasks yet. Start checking off tasks!'
        }
    };

    const state = states[currentView];

    emptyState.innerHTML = `
        <div class="empty-state-icon">${state.icon}</div>
        <p class="empty-state-text">${state.text}</p>
    `;

    taskListContainer.appendChild(emptyState);
}

// ========================================
// STATISTICS & COUNTERS
// ========================================

/**
 * Update all statistics
 */
function updateAllStats() {
    const total = tasks.length;
    const pending = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;

    // Animate stat values
    animateStatValue(statTotal, total);
    animateStatValue(statPending, pending);
    animateStatValue(statCompleted, completed);

    // Update badges
    badgeAll.textContent = total;
    badgePending.textContent = pending;
    badgeCompleted.textContent = completed;
}

/**
 * Animate stat value change
 */
function animateStatValue(element, newValue) {
    const oldValue = parseInt(element.textContent) || 0;
    
    if (oldValue !== newValue) {
        element.classList.add('animate');
        element.textContent = newValue;
        
        setTimeout(() => {
            element.classList.remove('animate');
        }, 400);
    }
}

// ========================================
// MOBILE MENU
// ========================================

/**
 * Toggle mobile menu
 */
function toggleMobileMenu(e) {
    e.stopPropagation();
    sidebar.classList.toggle('active');
}

// ========================================
// LOCAL STORAGE
// ========================================

/**
 * Save tasks to localStorage
 */
function saveTasksToStorage() {
    try {
        localStorage.setItem('taskflowTasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('Error saving tasks:', error);
    }
}

/**
 * Load tasks from localStorage
 */
function loadTasksFromStorage() {
    try {
        const stored = localStorage.getItem('taskflowTasks');
        if (stored) {
            tasks = JSON.parse(stored);
        }
    } catch (error) {
        console.error('Error loading tasks:', error);
        tasks = [];
    }
}

// ========================================
// START APPLICATION
// ========================================

document.addEventListener('DOMContentLoaded', init);