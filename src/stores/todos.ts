import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

export type TodoPriority = 'low' | 'medium' | 'high'
export type TodoFilter = 'all' | 'active' | 'completed'

export interface TodoItem {
  id: string
  title: string
  priority: TodoPriority
  completed: boolean
  createdAt: string
}

const STORAGE_KEY = 'codex-todo-demo.todos'

function loadTodos(): TodoItem[] {
  if (typeof window === 'undefined') {
    return []
  }

  const savedValue = window.localStorage.getItem(STORAGE_KEY)
  if (!savedValue) {
    return []
  }

  try {
    const parsed = JSON.parse(savedValue) as TodoItem[]
    return parsed.filter((todo) => typeof todo.title === 'string')
  } catch {
    return []
  }
}

export const useTodoStore = defineStore('todos', () => {
  const todos = ref<TodoItem[]>(loadTodos())
  const selectedFilter = ref<TodoFilter>('all')

  const filteredTodos = computed(() => {
    if (selectedFilter.value === 'active') {
      return todos.value.filter((todo) => !todo.completed)
    }

    if (selectedFilter.value === 'completed') {
      return todos.value.filter((todo) => todo.completed)
    }

    return todos.value
  })

  const activeCount = computed(
    () => todos.value.filter((todo) => !todo.completed).length,
  )
  const completedCount = computed(
    () => todos.value.filter((todo) => todo.completed).length,
  )
  const totalCount = computed(() => todos.value.length)

  watch(
    todos,
    (value) => {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      }
    },
    { deep: true },
  )

  function addTodo(title: string, priority: TodoPriority) {
    todos.value.unshift({
      id: crypto.randomUUID(),
      title: title.trim(),
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    })
  }

  function toggleTodo(id: string) {
    const todo = todos.value.find((item) => item.id === id)
    if (todo) {
      todo.completed = !todo.completed
    }
  }

  function removeTodo(id: string) {
    todos.value = todos.value.filter((todo) => todo.id !== id)
  }

  function renameTodo(id: string, title: string) {
    const todo = todos.value.find((item) => item.id === id)
    if (todo) {
      todo.title = title.trim()
    }
  }

  function setFilter(filter: TodoFilter) {
    selectedFilter.value = filter
  }

  function clearCompleted() {
    todos.value = todos.value.filter((todo) => !todo.completed)
  }

  return {
    todos,
    selectedFilter,
    filteredTodos,
    activeCount,
    completedCount,
    totalCount,
    addTodo,
    toggleTodo,
    removeTodo,
    renameTodo,
    setFilter,
    clearCompleted,
  }
})
