 // ---------- Timer Functionality ----------
    let timerTime = 60 * 60; // 60 minutes in seconds by default
    let initialTime = timerTime;
    let timerInterval = null;
    let isRunning = false;
    let focusTimeTotal = 0; // in seconds
    
    const timerDisplay = document.getElementById('timerDisplay');
    const progressBar = document.getElementById('progressBar');
    const timerStatus = document.getElementById('timerStatus');
    const startBtn = document.getElementById('startBtn');
    const totalFocusTimeEl = document.getElementById('totalFocusTime');
    const pomodoroCountEl = document.getElementById('pomodoroCount');
    
    // Timer duration presets
    const durationButtons = document.querySelectorAll('.duration-btn');
    
    function setDuration(minutes) {
      // Update active button
      durationButtons.forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');
      
      // Set timer
      timerTime = minutes * 60;
      initialTime = timerTime;
      resetTimer();
      updateTimerDisplay();
    }
    
    function setCustomDuration() {
      const customInput = document.getElementById('customDuration');
      const minutes = parseInt(customInput.value);
      
      if (minutes && minutes > 0) {
        // Update active button
        durationButtons.forEach(btn => btn.classList.remove('active'));
        
        timerTime = minutes * 60;
        initialTime = timerTime;
        resetTimer();
        updateTimerDisplay();
        customInput.value = '';
        
        showNotification('Custom Duration Set', `Timer set to ${minutes} minutes`);
      } else {
        showNotification('Invalid Duration', 'Please enter a valid number of minutes');
      }
    }
    
    function updateTimerDisplay() {
      const hours = Math.floor(timerTime / 3600);
      const minutes = Math.floor((timerTime % 3600) / 60);
      const seconds = timerTime % 60;
      
      if (hours > 0) {
        timerDisplay.textContent = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      }
      
      // Update progress bar
      const progressPercentage = 100 - (timerTime / initialTime * 100);
      progressBar.style.width = `${progressPercentage}%`;
    }
    
    function startTimer() {
      if (isRunning) return;
      
      isRunning = true;
      startBtn.innerHTML = '<i class="fas fa-play"></i><span>Resume</span>';
      timerStatus.textContent = 'Focusing...';
      timerStatus.style.color = 'var(--accent)';
      
      timerInterval = setInterval(() => {
        if (timerTime <= 0) {
          timerComplete();
          return;
        }
        
        timerTime--;
        focusTimeTotal++;
        updateTimerDisplay();
        updateTotalFocusTime();
      }, 1000);
    }
    
    function pauseTimer() {
      if (!isRunning) return;
      
      isRunning = false;
      clearInterval(timerInterval);
      timerStatus.textContent = 'Paused';
      timerStatus.style.color = 'var(--warning)';
    }
    
    function resetTimer() {
      pauseTimer();
      timerTime = initialTime;
      updateTimerDisplay();
      timerStatus.textContent = 'Ready to start';
      timerStatus.style.color = 'white';
      startBtn.innerHTML = '<i class="fas fa-play"></i><span>Start</span>';
    }
    
    function timerComplete() {
      pauseTimer();
      timerStatus.textContent = 'Session Complete!';
      timerStatus.style.color = 'white';
      
      // Play sound
      playCompletionSound();
      
      // Update pomodoro count
      const pomodoroCount = parseInt(localStorage.getItem('pomodoroCount') || '0') + 1;
      localStorage.setItem('pomodoroCount', pomodoroCount.toString());
      pomodoroCountEl.textContent = pomodoroCount;
      
      // Show notification
      showNotification('Great Job!', 'Study session completed successfully');
    }
    
    function updateTotalFocusTime() {
      const totalSeconds = parseInt(localStorage.getItem('totalFocusTime') || '0') + 1;
      localStorage.setItem('totalFocusTime', totalSeconds.toString());
      
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      totalFocusTimeEl.textContent = `${hours}h ${minutes}m`;
    }
    
    function playCompletionSound() {
      // Create a pleasant completion sound
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create oscillator for the main tone
        const oscillator = audioContext.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
        
        // Create gain node for volume control
        const gainNode = audioContext.createGain();
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1.5);
        
        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Play the sound
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 1.5);
      } catch (e) {
        console.log("Audio not supported");
      }
    }
    
    // ---------- To-Do List Functionality ----------
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    let currentFilter = 'all';
    
    // DOM elements
    const taskList = document.getElementById('taskList');
    const emptyState = document.getElementById('emptyState');
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const pendingTasksEl = document.getElementById('pendingTasks');
    const tasksCompletedEl = document.getElementById('tasksCompleted');
    
    // Task modal
    const addTaskModal = document.getElementById('addTaskModal');
    
    function openAddTaskModal() {
      addTaskModal.classList.add('active');
    }
    
    function closeAddTaskModal() {
      addTaskModal.classList.remove('active');
      document.getElementById('taskTitle').value = '';
    }
    
    function addTaskFromModal() {
      const title = document.getElementById('taskTitle').value.trim();
      const priority = document.getElementById('taskPriority').value;
      const category = document.getElementById('taskCategory').value;
      
      if (!title) {
        showNotification('Error', 'Please enter a task title');
        return;
      }
      
      const task = {
        id: Date.now(),
        title,
        priority,
        category,
        completed: false,
        createdAt: new Date().toISOString()
      };
      
      tasks.push(task);
      saveTasks();
      closeAddTaskModal();
      
      showNotification('Task Added', `${title} has been added to your list`);
    }
    
    function toggleTaskCompletion(id) {
      const taskIndex = tasks.findIndex(task => task.id === id);
      if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        
        // Update tasks completed count
        const completedCount = tasks.filter(task => task.completed).length;
        tasksCompletedEl.textContent = completedCount;
      }
    }
    
    function deleteTask(id) {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
    }
    
    function editTask(id) {
      const task = tasks.find(task => task.id === id);
      if (!task) return;
      
      const newTitle = prompt("Edit task title:", task.title);
      if (newTitle && newTitle.trim()) {
        task.title = newTitle.trim();
        saveTasks();
        showNotification('Task Updated', 'Task has been updated successfully');
      }
    }
    
    function saveTasks() {
      localStorage.setItem("tasks", JSON.stringify(tasks));
      renderTasks();
      updateTaskStats();
    }
    
    function renderTasks() {
      // Filter tasks based on current filter
      let filteredTasks = tasks;
      
      if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
      } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
      } else if (currentFilter === 'high') {
        filteredTasks = tasks.filter(task => task.priority === 'high');
      }
      
      // Sort tasks: high priority first, then by creation date
      filteredTasks.sort((a, b) => {
        // Priority order: high > medium > low
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        // If same priority, newest first
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
      
      // Render tasks
      if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        taskList.innerHTML = '';
      } else {
        emptyState.style.display = 'none';
        
        let tasksHTML = '';
        filteredTasks.forEach(task => {
          const priorityClass = `priority-${task.priority}`;
          const categoryIcon = getCategoryIcon(task.category);
          
          tasksHTML += `
            <div class="task-item ${task.completed ? 'completed' : ''}">
              <div class="task-checkbox" onclick="toggleTaskCompletion(${task.id})">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
              </div>
              
              <div class="task-content">
                <div class="task-title">${task.title}</div>
                <div class="task-meta">
                  <span><i class="fas ${categoryIcon}"></i> ${task.category}</span>
                  <span><i class="far fa-clock"></i> ${formatDate(task.createdAt)}</span>
                  <span class="task-priority ${priorityClass}">${task.priority} priority</span>
                </div>
              </div>
              
              <div class="task-actions">
                <button class="action-btn" onclick="editTask(${task.id})">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn" onclick="deleteTask(${task.id})">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>
          `;
        });
        
        taskList.innerHTML = tasksHTML;
      }
    }
    
    function filterTasks(filter) {
      currentFilter = filter;
      
      // Update active filter button
      document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');
      
      renderTasks();
    }
    
    function updateTaskStats() {
      const total = tasks.length;
      const completed = tasks.filter(task => task.completed).length;
      const pending = total - completed;
      
      totalTasksEl.textContent = total;
      completedTasksEl.textContent = completed;
      pendingTasksEl.textContent = pending;
      tasksCompletedEl.textContent = completed;
    }
    
    function getCategoryIcon(category) {
      const icons = {
        'math': 'fa-calculator',
        'science': 'fa-flask',
        'language': 'fa-language',
        'history': 'fa-landmark',
        'general': 'fa-book',
        'other': 'fa-tasks'
      };
      
      return icons[category] || 'fa-tasks';
    }
    
    function formatDate(dateString) {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);
      
      if (diffMins < 60) {
        return `${diffMins} min ago`;
      } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      } else if (diffDays < 7) {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      } else {
        return date.toLocaleDateString();
      }
    }
    
    // ---------- Notes Functionality ----------
    const notesContent = document.getElementById('notesContent');
    
    // Load saved notes
    const savedNotes = localStorage.getItem("notes");
    if (savedNotes) {
      notesContent.value = savedNotes;
    }
    
    function saveNotes() {
      localStorage.setItem("notes", notesContent.value);
      showNotification('Notes Saved', 'Your notes have been saved successfully');
    }
    
    function clearNotes() {
      if (confirm("Are you sure you want to clear all notes?")) {
        notesContent.value = "";
        localStorage.removeItem("notes");
        showNotification('Notes Cleared', 'All notes have been cleared');
      }
    }
    
    // Auto-save notes after 2 seconds of no typing
    let notesTimeout;
    notesContent.addEventListener('input', () => {
      clearTimeout(notesTimeout);
      notesTimeout = setTimeout(() => {
        localStorage.setItem("notes", notesContent.value);
      }, 2000);
    });
    
    // ---------- Notification System ----------
    const notification = document.getElementById('notification');
    const notificationTitle = document.getElementById('notificationTitle');
    const notificationMessage = document.getElementById('notificationMessage');
    
    function showNotification(title, message) {
      notificationTitle.textContent = title;
      notificationMessage.textContent = message;
      notification.classList.add('show');
      
      setTimeout(() => {
        notification.classList.remove('show');
      }, 3000);
    }
    
    // ---------- Initialize Dashboard ----------
    function initDashboard() {
      // Load stats
      const totalFocusSeconds = parseInt(localStorage.getItem('totalFocusTime') || '0');
      const hours = Math.floor(totalFocusSeconds / 3600);
      const minutes = Math.floor((totalFocusSeconds % 3600) / 60);
      totalFocusTimeEl.textContent = `${hours}h ${minutes}m`;
      
      const pomodoroCount = localStorage.getItem('pomodoroCount') || '0';
      pomodoroCountEl.textContent = pomodoroCount;
      
      // Load tasks and update stats
      updateTaskStats();
      renderTasks();
      
      // Initialize timer display
      updateTimerDisplay();
    }
    
    // Initialize when page loads
    document.addEventListener('DOMContentLoaded', initDashboard);
    
    // Allow Enter key to add task in modal
    document.getElementById('taskTitle').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addTaskFromModal();
      }
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
      if (e.target === addTaskModal) {
        closeAddTaskModal();
      }
    });