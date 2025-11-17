import { createRouter, createWebHistory } from 'vue-router';
import Auth from '../pages/Auth.vue';
import Dashboard from '../pages/Dashboard.vue';
import { useUserStore } from '../store/user';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/auth',
      name: 'auth',
      component: Auth,
    },
    {
      path: '/',
      name: 'dashboard',
      component: Dashboard,
      meta: { requiresAuth: true }, 
    },
  ],
});


router.beforeEach((to, from) => {
  
  const userStore = useUserStore();

  const isAuthenticated = !!userStore.user;

  
  if (to.meta.requiresAuth && !isAuthenticated) {
    return { name: 'auth' };
  } 
  
  
  if (to.name === 'auth' && isAuthenticated) {
    return { name: 'dashboard' };
  }
  

  return true;
});

export default router;