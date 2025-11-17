<template>
  <div id="app-wrapper">
    <RouterView /> 
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue';
import { useUserStore } from './store/user';
import { useRouter, useRoute } from 'vue-router';

const userStore = useUserStore();
const router = useRouter();
const route = useRoute();

// 1. Initial Check on Component Mount
onMounted(() => {
  // Fetches the user from Supabase on app load (initial session check)
  userStore.fetchUser();
});

// 2. Watch for changes in the user state and handle redirection
watch(() => userStore.user, (newUser, oldUser) => {
  // If user becomes logged in (redirect from auth page to dashboard)
  if (newUser && !oldUser) {
    if (route.name === 'auth') {
      router.push({ name: 'dashboard' });
    }
  } 
  
  // If user logs out (redirect from any page to auth page)
  else if (!newUser && oldUser) {
    router.push({ name: 'auth' });
  }
}, { immediate: true }); // Runs the check once immediately on load

</script>

<style>
/* Global styles */
body {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: Arial, sans-serif;
  background-color: #f8f8f8;
}
</style>