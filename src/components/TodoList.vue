<template>
  <section>
    <form @submit.prevent="createTodo" class="add-form card"> 
      <input v-model="newTitle" class="add-input" placeholder="What needs to be done?" />
      <button type="submit" class="btn">Add</button>
    </form>

    <ul class="todos card">
      <li v-for="todo in todos" :key="todo.id" class="todo-row">
        <TodoItem :todo="todo" @toggle="toggle" @delete="remove" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import axios, { AxiosResponse } from 'axios'
import TodoItem from './TodoItem.vue'
import type { Todo, TodoInput } from '../types'

// Candidate API bases (checked in order). You can set VITE_API_BASE in .env to avoid probing.
const CANDIDATE_BASES = [
  import.meta.env.VITE_API_BASE,
  '/api', // let dev proxy or same-origin work when available
  'http://localhost:3333/api',
  'http://localhost:3334/api',
  'http://localhost:3335/api'
].filter(Boolean) as string[]

const todos = ref<Todo[]>([])
const newTitle = ref('')
const loading = ref(false)
const errorMessage = ref<string | null>(null)

// Generic helper: try the candidate bases until a request works
async function tryRequest<T>(fn: (base: string) => Promise<AxiosResponse<T>>): Promise<AxiosResponse<T>>{
  let lastErr: any = null
  for (const base of CANDIDATE_BASES){
    try{
      const res = await fn(base)
      // if we get a response, consider base valid and return
      return res
    }catch(err){
      lastErr = err
      // continue to next candidate
    }
  }
  // all candidates failed
  throw lastErr
}

async function fetchTodos(){
  try{
    loading.value = true
    const res = await tryRequest<Todo[]>((base) => axios.get(`${base}/todos`))
    todos.value = res.data
  }catch(err){
    console.error('Failed to fetch todos', err)
    errorMessage.value = 'Unable to load todos — backend may be offline or on a different port.'
  }finally{
    loading.value = false
  }
}

async function createTodo(){
  if (!newTitle.value.trim()) return
  const payload: TodoInput = { title: newTitle.value }
  try{
    loading.value = true
    errorMessage.value = null
    const res = await tryRequest<Todo>((base) => axios.post(`${base}/todos`, payload))
    todos.value.push(res.data)
    newTitle.value = ''
  }catch(err){
    console.error('Create todo failed', err)
    errorMessage.value = 'Failed to add todo — backend unreachable. Check server and retry.'
  }finally{
    loading.value = false
  }
}

async function toggle(id: string){
  const todo = todos.value.find(t => t.id === id)
  if (!todo) return
  try{
    const res = await tryRequest<Todo>((base) => axios.put(`${base}/todos/${id}`, { completed: !todo.completed }))
    const updated = res.data
    const idx = todos.value.findIndex(t => t.id === id)
    if (idx !== -1) todos.value[idx] = updated
  }catch(err){
    console.error('Toggle failed', err)
    errorMessage.value = 'Failed to update todo — backend unreachable.'
  }
}

async function remove(id: string){
  try{
    await tryRequest<void>((base) => axios.delete(`${base}/todos/${id}`))
    todos.value = todos.value.filter(t => t.id !== id)
  }catch(err){
    console.error('Delete failed', err)
    errorMessage.value = 'Failed to delete todo — backend unreachable.'
  }
}

onMounted(fetchTodos)
</script>

<style scoped>
.add-form{display:flex;gap:8px;margin-bottom:16px;padding:12px}
.add-form .add-input{flex:1;padding:8px}
.todos{list-style:none;padding:0;margin-top:12px}
</style>