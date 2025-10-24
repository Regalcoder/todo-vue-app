<template>
  <main class="container">
    <div class="app-header">
      <div class="app-title">
        <span>Todo Vue App</span>
        <span class="subtitle">Clean, simple todo list with a modern UI</span>
      </div>
      <button class="theme-toggle" @click="toggleTheme" aria-label="Toggle theme">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" fill="currentColor" />
        </svg>
        <span>{{ theme === 'dark' ? 'Dark' : 'Light' }}</span>
      </button>
    </div>

    <div class="card">
      <TodoList />
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import TodoList from './components/TodoList.vue'

const theme = ref<'light'|'dark'>(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light')

function applyTheme(t: string){
  if (t === 'dark') document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
}

function toggleTheme(){
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  localStorage.setItem('theme', theme.value)
  applyTheme(theme.value)
}

onMounted(()=>{
  const stored = localStorage.getItem('theme')
  if (stored) theme.value = stored === 'dark' ? 'dark' : 'light'
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) theme.value = 'dark'
  applyTheme(theme.value)
})
</script>

<style scoped>
.container{max-width:900px;margin:36px auto;padding:20px}
</style>