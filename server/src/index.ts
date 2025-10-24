import express from 'express'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'
import type { Todo, TodoInput } from '../../src/types'

const app = express()
app.use(cors())
app.use(express.json())

let todos: Todo[] = [
  { id: uuidv4(), title: 'Welcome to Todo Vue App', completed: false, createdAt: new Date().toISOString() }
]

app.get('/api/todos', (_req, res) => {
  res.json(todos)
})

app.post('/api/todos', (req, res) => {
  const body: TodoInput = req.body
  const newTodo: Todo = { id: uuidv4(), title: body.title, completed: !!body.completed, createdAt: new Date().toISOString() }
  todos.push(newTodo)
  res.status(201).json(newTodo)
})

app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params
  const body: Partial<TodoInput> = req.body
  const idx = todos.findIndex(t => t.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' })
  todos[idx] = { ...todos[idx], ...body }
  res.json(todos[idx])
})

app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params
  const idx = todos.findIndex(t => t.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' })
  todos = todos.filter(t => t.id !== id)
  res.status(204).send()
})

const DEFAULT_PORT = process.env.PORT ? Number(process.env.PORT) : 3333
const MAX_RETRIES = 5

function startServer(port: number, attemptsLeft = MAX_RETRIES) {
  const server = app.listen(port, () => console.log(`API server listening on http://localhost:${port}`))

  server.on('error', (err: any) => {
    if (err && err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} is already in use.`)
      if (attemptsLeft > 0) {
        const nextPort = port + 1
        console.log(`Trying port ${nextPort} (${attemptsLeft} attempts left)...`)
        // small delay before retrying
        setTimeout(() => startServer(nextPort, attemptsLeft - 1), 250)
        return
      }
      console.error(`Failed to bind server after ${MAX_RETRIES} attempts. Either free the port or set PORT to a different value.`)
      console.error(`On Windows you can run: netstat -ano | findstr :${port}  (then taskkill /PID <pid> /F)`)
      process.exit(1)
    } else {
      console.error('Server error:', err)
      process.exit(1)
    }
  })
}

startServer(DEFAULT_PORT)
