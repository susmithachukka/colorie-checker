/**
 * VitalTrack Calorie Counter - Vanilla JavaScript Implementation
 * Beginner-friendly, well-commented code.
 */

// State Management: Load data from local storage or use defaults
let items = JSON.parse(localStorage.getItem('vitaltrack_items') || '[]');
let dailyGoal = parseInt(localStorage.getItem('vitaltrack_goal') || '2000');

// DOM Elements: Selecting elements from the HTML
const goalInput = document.getElementById('goal-input');
const remainingVal = document.getElementById('remaining-val');
const consumedVal = document.getElementById('consumed-val');
const percentVal = document.getElementById('percent-val');
const progressBar = document.getElementById('progress-bar');
const addForm = document.getElementById('add-form');
const foodNameInput = document.getElementById('food-name');
const foodCaloriesInput = document.getElementById('food-calories');
const foodList = document.getElementById('food-list');
const emptyState = document.getElementById('empty-state');

/**
 * Initialize the application
 */
function init() {
  // Set initial goal input value
  goalInput.value = dailyGoal;
  
  // Initial render of the list and stats
  render();
  
  // Event Listener: Update goal when user changes the input
  goalInput.addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val > 0) {
      dailyGoal = val;
      localStorage.setItem('vitaltrack_goal', dailyGoal);
      updateStats();
    }
  });

  // Event Listener: Handle form submission to add new food
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addItem();
  });
}

/**
 * Add a new food item to the list
 */
function addItem() {
  const name = foodNameInput.value.trim();
  const calories = parseInt(foodCaloriesInput.value);

  if (name && !isNaN(calories)) {
    // Create a new item object
    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      calories: calories,
      timestamp: Date.now()
    };

    // Add to the beginning of the array
    items.unshift(newItem);
    
    // Save to local storage and update the UI
    saveAndRender();
    
    // Reset form fields
    foodNameInput.value = '';
    foodCaloriesInput.value = '';
    foodNameInput.focus();
  }
}

/**
 * Remove a food item by its ID
 */
function deleteItem(id) {
  items = items.filter(item => item.id !== id);
  saveAndRender();
}

/**
 * Save current items to local storage and re-render the UI
 */
function saveAndRender() {
  localStorage.setItem('vitaltrack_items', JSON.stringify(items));
  render();
}

/**
 * Calculate and update the statistics (Total, Remaining, Progress Bar)
 */
function updateStats() {
  const totalConsumed = items.reduce((sum, item) => sum + item.calories, 0);
  const remaining = Math.max(0, dailyGoal - totalConsumed);
  const percentage = Math.min(100, (totalConsumed / dailyGoal) * 100);

  // Update text values
  remainingVal.textContent = remaining.toLocaleString();
  consumedVal.textContent = `${totalConsumed.toLocaleString()} kcal consumed`;
  percentVal.textContent = `${Math.round(percentage)}%`;
  
  // Update progress bar width
  progressBar.style.width = `${percentage}%`;

  // Visual feedback: Turn red if over goal
  if (totalConsumed > dailyGoal) {
    progressBar.classList.remove('bg-black');
    progressBar.classList.add('bg-red-500');
    remainingVal.classList.add('text-red-500');
  } else {
    progressBar.classList.add('bg-black');
    progressBar.classList.remove('bg-red-500');
    remainingVal.classList.remove('text-red-500');
  }
}

/**
 * Render the list of food items and update the UI state
 */
function render() {
  // Update the top stats first
  updateStats();

  // Show or hide the empty state message
  if (items.length === 0) {
    emptyState.style.display = 'block';
    foodList.innerHTML = '';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  // Clear current list and rebuild it
  foodList.innerHTML = '';
  items.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'bg-white rounded-2xl p-4 flex items-center justify-between border border-black/5 shadow-sm item-enter';
    
    itemEl.innerHTML = `
      <div class="flex flex-col">
        <span class="text-sm font-semibold">${item.name}</span>
        <span class="text-[10px] text-black/40 uppercase font-bold tracking-wider">${new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <div class="flex items-center gap-4">
        <span class="font-mono text-sm font-medium">${item.calories} <span class="text-[10px] text-black/30">KCAL</span></span>
        <button class="delete-btn p-2 hover:bg-red-50 text-black/20 hover:text-red-500 rounded-lg transition-all cursor-pointer" data-id="${item.id}">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
        </button>
      </div>
    `;

    // Add click event to the delete button
    const deleteBtn = itemEl.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteItem(item.id));
    
    foodList.appendChild(itemEl);
  });
}

// Start the app when the script loads
init();
