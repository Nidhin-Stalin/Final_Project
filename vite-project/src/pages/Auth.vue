<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2 class="title">Welcome to Your Todo App</h2>

      <form v-if="isSignIn" @submit.prevent="handleSignIn" class="auth-form">
        <h3>Sign In</h3>
        <input 
          type="email" 
          v-model="email" 
          placeholder="Email" 
          required 
          class="input-field"
        />
        <input 
          type="password" 
          v-model="password" 
          placeholder="Password" 
          required 
          class="input-field"
        />
        <button type="submit" class="primary-button">Log In</button>
      </form>

      <form v-else @submit.prevent="handleSignUp" class="auth-form">
        <h3>Create Account</h3>
        <input 
          type="email" 
          v-model="email" 
          placeholder="Email" 
          required 
          class="input-field"
        />
        <input 
          type="password" 
          v-model="password" 
          placeholder="Password" 
          required 
          class="input-field"
        />
        <button type="submit" class="primary-button">Sign Up</button>
      </form>

      <p class="toggle-text">
        {{ isSignIn ? "Don't have an account?" : "Already have an account?" }}
        <a href="#" @click.prevent="isSignIn = !isSignIn" class="toggle-link">
          {{ isSignIn ? "Sign Up" : "Sign In" }}
        </a>
      </p>

      <div v-if="authError" class="message error-message">{{ authError }}</div>
      <div v-if="authMessage" class="message success-message">{{ authMessage }}</div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useUserStore } from '../store/user';
import { useRouter } from 'vue-router';

// Get the user store and router
const userStore = useUserStore();
const router = useRouter();

// State for toggling between sign in and sign up forms
const isSignIn = ref(true); // Start on the Sign In view

// Form data
const email = ref('');
const password = ref('');

// Error and message handling
const authError = ref(null);
const authMessage = ref(null);

// Sign Up Function
const handleSignUp = async () => {
  authError.value = null;
  authMessage.value = null;
  try {
    await userStore.signUp(email.value, password.value);
    // Show message to check email, as required by the brief
    authMessage.value = 'Sign up successful! Please check your email to confirm.';
    email.value = '';
    password.value = '';
  } catch (error) {
    authError.value = error.message;
  }
};

// Sign In Function
const handleSignIn = async () => {
  authError.value = null;
  try {
    await userStore.signIn(email.value, password.value);
    // On successful sign-in, redirect to the dashboard
    router.push({ name: 'dashboard' });
  } catch (error) {
    authError.value = error.message;
  }
};
</script>

<style scoped>
/* Main Layout */
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* Card Styling */
.auth-card {
  background: white;
  padding: 40px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.title {
  color: #333;
  margin-bottom: 20px;
  font-size: 1.8em;
}

/* Form Elements */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 25px;
}

.input-field {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1em;
}

.primary-button {
  background-color: #007bff;
  color: white;
  padding: 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.1em;
  transition: background-color 0.3s;
}

.primary-button:hover {
  background-color: #0056b3;
}

/* Messages and Toggle */
.message {
  padding: 10px;
  border-radius: 4px;
  margin-top: 15px;
  font-size: 0.9em;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.toggle-text {
  margin-top: 20px;
  font-size: 0.9em;
  color: #555;
}

.toggle-link {
  color: #007bff;
  text-decoration: none;
  font-weight: bold;
}

.toggle-link:hover {
  text-decoration: underline;
}
</style>