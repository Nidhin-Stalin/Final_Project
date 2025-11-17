import { defineStore } from 'pinia';
import { supabase } from '../supabase.js'; 
import { useUserStore } from './user';

export const useTaskStore = defineStore('tasks', {
  state: () => ({
    tasks: null,
  }),
  actions: {

    async fetchTasks() {
      const { data: tasks, error } = await supabase
        .from('tasks')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      this.tasks = tasks;
    },

   
    async addTask(title) {
      const { user } = useUserStore(); 
      const { data, error } = await supabase.from('tasks').insert([
        {
          user_id: user.id,
          title: title,
          is_complete: false,
        },
      ]).select(); 

      if (error) throw error;

      if (data) this.tasks = [data[0], ...this.tasks];
    },

    async deleteTask(taskId) {
      const { error } = await supabase.from('tasks').delete().match({ id: taskId });
      if (error) throw error;
   
      this.tasks = this.tasks.filter((task) => task.id !== taskId);
    },

    async updateTaskStatus(taskId, status) {
      const { error } = await supabase
        .from('tasks')
        .update({ is_complete: status })
        .match({ id: taskId });
      
      if (error) throw error;
      
 
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) task.is_complete = status;
    },

    async updateTaskTitle(taskId, title) {
      const { error } = await supabase
        .from('tasks')
        .update({ title: title })
        .match({ id: taskId });
      
      if (error) throw error;
      
      const task = this.tasks.find((t) => t.id === taskId);
      if (task) task.title = title;
    },
  },
});