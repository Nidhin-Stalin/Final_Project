<template>
  <div class="dashboard-container">
    <header class="app-header">
      <h1>My Tasks</h1>
      <button @click="handleSignOut" class="sign-out-button">
        Sign Out
      </button>
    </header>

    <form @submit.prevent="handleAddTask" class="task-form">
      <input 
        type="text" 
        v-model="newTaskTitle" 
        placeholder="What needs to be done?" 
        required 
        class="task-input"
      />
      <button type="submit" class="add-button">
        Add
      </button>
    </form>

    <div v-if="taskStore.tasks" class="task-list-section">
      
      <h2 v-if="activeTasks.length > 0" class="list-title">Active ({{ activeTasks.length }})</h2>
      <ul class="task-list">
        <li v-for="task in activeTasks" :key="task.id" class="task-item">
          
          <div v-if="editingId === task.id" class="edit-mode">
            <input type="text" v-model="editingTitle" class="edit-input" />
            <button @click="handleUpdateTask(task.id)" class="save-button">Save</button>
            <button @click="editingId = null" class="cancel-button">Cancel</button>
          </div>

          <div v-else class="task-content">
            <span class="task-title">{{ task.title }}</span>

            <div class="task-actions">
              <button @click="handleToggleComplete(task)" class="complete-button">
                Done
              </button>
              <button @click="startEdit(task)" class="edit-button">Edit</button>
              <button @click="handleDeleteTask(task.id)" class="delete-button">
                Delete
              </button>
            </div>
          </div>
        </li>
      </ul>
      
      <h2 v-if="completedTasks.length > 0" class="list-title completed-title">Completed ({{ completedTasks.length }})</h2>
      <ul class="task-list completed-list">
        <li v-for="task in completedTasks" :key="task.id" class="task-item completed-item">
          
          <div class="task-content">
            <span class="task-title completed-text">{{ task.title }}</span>

            <div class="task-actions">
              <button @click="handleToggleComplete(task)" class="incomplete-button">
                Un-do
              </button>
              <button disabled class="edit-button disabled-button">Edit</button>
              <button @click="handleDeleteTask(task.id)" class="delete-button">
                Delete
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>
    
    <p v-else>Loading tasks...</p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useUserStore } from '../store/user';
import { useTaskStore } from '../store/task';
import { useRouter } from 'vue-router';

// 1. Setup Stores and Router
const userStore = useUserStore();
const taskStore = useTaskStore();
const router = useRouter();

// New task form data
const newTaskTitle = ref('');

// --- Editing state variables ---
const editingId = ref(null);
const editingTitle = ref('');

// 2. Fetch Tasks when component mounts
onMounted(() => {
  taskStore.fetchTasks();
});

// 3. Computed properties for filtering tasks
const activeTasks = computed(() => {
  if (!taskStore.tasks) return [];
  return taskStore.tasks.filter(task => !task.is_complete);
});

const completedTasks = computed(() => {
  if (!taskStore.tasks) return [];
  return taskStore.tasks.filter(task => task.is_complete);
});

// 4. CRUD Action Handlers

// Add a new task (CREATE)
const handleAddTask = async () => {
  if (!newTaskTitle.value.trim()) return; 
  try {
    await taskStore.addTask(newTaskTitle.value);
    newTaskTitle.value = ''; 
  } catch (error) {
    console.error('Error adding task:', error.message);
  }
};

// Toggle complete/incomplete status (UPDATE)
const handleToggleComplete = async (task) => {
  try {
    await taskStore.updateTaskStatus(task.id, !task.is_complete);
  } catch (error) {
    console.error('Error updating task status:', error.message);
  }
};

// Delete a task (DELETE)
const handleDeleteTask = async (taskId) => {
  if (!confirm('Are you sure you want to delete this task permanently?')) return;
  try {
    await taskStore.deleteTask(taskId);
  } catch (error) {
    console.error('Error deleting task:', error.message);
  }
};

// --- Editing Functions (UPDATE) ---

// Function to set up the edit state
const startEdit = (task) => {
  editingId.value = task.id;
  editingTitle.value = task.title;
};

// Function to save the updated title
const handleUpdateTask = async (taskId) => {
  if (!editingTitle.value.trim()) return;
  try {
    await taskStore.updateTaskTitle(taskId, editingTitle.value);
    editingId.value = null; // Exit editing state
  } catch (error) {
    console.error('Error updating task title:', error.message);
  }
};

// Sign out (LOGOUT)
const handleSignOut = async () => {
  try {
    await userStore.signOut();
    router.push({ name: 'auth' }); // Redirects to the login page on success
  } catch (error) {
    console.error('Error signing out:', error.message);
  }
};
</script>

<style scoped>
/* Color Palette */
:root {
  --primary-color: #4a90e2; /* Blue */
  --secondary-color: #50e3c2; /* Teal */
  --danger-color: #ff4136; /* Red */
  --text-color: #333;
  --bg-color: #f8f8f8;
  --card-bg: #fff;
}

/* Base Styles */
.dashboard-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20px;
  border-bottom: 2px solid #eee;
  margin-bottom: 30px;
}

.sign-out-button {
  background: var(--danger-color);
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

.sign-out-button:hover {
  background: #cc0000;
}

/* Task Input Form */
.task-form {
  display: flex;
  margin-bottom: 40px;
  gap: 10px;
}

.task-input {
  flex-grow: 1;
  padding: 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  font-size: 1em;
}

.add-button {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1em;
  transition: background 0.3s;
}

.add-button:hover {
  background: #3a7bd5;
}

/* Task Lists */
.list-title {
  border-bottom: 1px solid #ddd;
  padding-bottom: 5px;
  margin-top: 30px;
  margin-bottom: 15px;
  color: var(--primary-color);
}

.completed-title {
  color: #777;
}

.task-list {
  list-style: none;
  padding: 0;
}

.task-item {
  background: var(--card-bg);
  padding: 15px;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  margin-bottom: 10px;
}

.task-content, .edit-mode {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-title {
  flex-grow: 1;
  padding-right: 20px;
  font-size: 1.1em;
  color: var(--text-color);
}

.completed-text {
  text-decoration: line-through;
  color: #a0a0a0;
  font-style: italic;
}

/* Task Actions & Buttons */
.task-actions {
  display: flex;
  gap: 8px;
}

.complete-button {
  background: var(--secondary-color);
  color: white;
}

.incomplete-button {
  background: #ffc107; /* Yellow */
  color: var(--text-color);
}

.edit-button {
  background: #6c757d; /* Gray */
  color: white;
}

.delete-button {
  background: var(--danger-color);
  color: white;
}

.complete-button, .incomplete-button, .edit-button, .delete-button {
  border: none;
  padding: 6px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.disabled-button {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Editing Mode Styles */
.edit-mode {
  width: 100%;
}

.edit-input {
  flex-grow: 1;
  padding: 8px;
  border: 1px solid var(--primary-color);
  border-radius: 4px;
  margin-right: 10px;
}

.save-button {
  background: var(--primary-color);
  color: white;
}

.cancel-button {
  background: #ccc;
  color: var(--text-color);
}

.save-button, .cancel-button {
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
}
</style>