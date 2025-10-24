<template>
  <div class="todo-item">
    <div class="left">
      <label :class="{completed: todo.completed}" class="todo-label">
        <input type="checkbox" :checked="todo.completed" @change="$emit('toggle', todo.id)" />
        <span class="checkbox" aria-hidden></span>
        <span class="title">{{ todo.title }}</span>
      </label>
    </div>
    <button class="delete" @click="$emit('delete', todo.id)" aria-label="Delete">×</button>
  </div>
</template>

<script setup lang="ts">
import type { Todo } from '../types'
const props = defineProps<{ todo: Todo }>()
</script>

<style scoped>
.todo-item{display:flex;align-items:center;justify-content:space-between;padding:10px 0}
.left{display:flex;align-items:center;gap:12px}
.todo-label{display:flex;align-items:center;gap:12px}
.todo-label input{position:absolute;opacity:0;pointer-events:none}
.checkbox{width:18px;height:18px;border-radius:6px;border:2px solid rgba(15,23,36,0.08);display:inline-block;position:relative;background:transparent;transition:all .18s ease}
.todo-label .title{font-size:15px;color:var(--text)}
.todo-label.completed .title{text-decoration:line-through;color:var(--muted);opacity:0.85}
.todo-label.completed .checkbox{background:linear-gradient(180deg,var(--accent),var(--accent-600));border-color:transparent;box-shadow:0 6px 16px rgba(79,70,229,0.12)}
.todo-label.completed .checkbox::after{content:'✔';color:white;font-size:11px;position:absolute;left:3px;top:0}
.delete{background:transparent;border:none;font-size:20px;line-height:1;color:var(--danger);cursor:pointer;padding:6px;border-radius:8px;transition:transform .12s ease,color .12s}
.delete:hover{transform:translateY(-2px);color:var(--danger)}
</style>