<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useTodoStore, type TodoFilter, type TodoPriority } from './stores/todos'

const todoStore = useTodoStore()
const { filteredTodos, activeCount, completedCount, totalCount, selectedFilter } =
  storeToRefs(todoStore)

const draftTitle = ref('')
const draftPriority = ref<TodoPriority>('medium')
const editingId = ref<string | null>(null)
const editingTitle = ref('')

const filters: TodoFilter[] = ['all', 'active', 'completed']
const priorityOptions: TodoPriority[] = ['low', 'medium', 'high']

const canCreate = computed(() => draftTitle.value.trim().length > 0)

function addTodo() {
  if (!canCreate.value) {
    return
  }

  todoStore.addTodo(draftTitle.value, draftPriority.value)
  draftTitle.value = ''
  draftPriority.value = 'medium'
}

function startEditing(id: string, title: string) {
  editingId.value = id
  editingTitle.value = title
}

function saveEditing(id: string) {
  const trimmedTitle = editingTitle.value.trim()
  if (!trimmedTitle) {
    todoStore.removeTodo(id)
  } else {
    todoStore.renameTodo(id, trimmedTitle)
  }

  editingId.value = null
  editingTitle.value = ''
}

function cancelEditing() {
  editingId.value = null
  editingTitle.value = ''
}

function formatFilterLabel(filter: TodoFilter) {
  if (filter === 'all') return 'All'
  if (filter === 'active') return 'Active'
  return 'Completed'
}

function formatPriorityLabel(priority: TodoPriority) {
  return priority.charAt(0).toUpperCase() + priority.slice(1)
}
</script>

<template>
  <main class="shell">
    <section class="hero">
      <div>
        <p class="eyebrow">Codex Demo</p>
        <h1>Plan the day without losing the thread.</h1>
        <p class="hero-copy">
          A lightweight Vue, Vite, and Pinia to-do app with persistence, inline
          editing, filters, and clear priorities.
        </p>
      </div>

      <div class="hero-card">
        <p class="hero-card-label">Today at a glance</p>
        <div class="hero-stats">
          <div>
            <span>{{ totalCount }}</span>
            <p>Total tasks</p>
          </div>
          <div>
            <span>{{ activeCount }}</span>
            <p>Still active</p>
          </div>
          <div>
            <span>{{ completedCount }}</span>
            <p>Completed</p>
          </div>
        </div>
      </div>
    </section>

    <section class="board">
      <form class="composer" @submit.prevent="addTodo">
        <label class="field">
          <span>Task</span>
          <input
            v-model="draftTitle"
            type="text"
            name="title"
            placeholder="Prepare demo rehearsal notes"
            autocomplete="off"
          />
        </label>

        <label class="field">
          <span>Priority</span>
          <select v-model="draftPriority" name="priority">
            <option
              v-for="priority in priorityOptions"
              :key="priority"
              :value="priority"
            >
              {{ formatPriorityLabel(priority) }}
            </option>
          </select>
        </label>

        <button class="primary-button" type="submit" :disabled="!canCreate">
          Add task
        </button>
      </form>

      <div class="toolbar">
        <div class="filters" role="tablist" aria-label="Task filters">
          <button
            v-for="filter in filters"
            :key="filter"
            type="button"
            class="filter-button"
            :class="{ active: selectedFilter === filter }"
            @click="todoStore.setFilter(filter)"
          >
            {{ formatFilterLabel(filter) }}
          </button>
        </div>

        <button
          class="secondary-button"
          type="button"
          :disabled="completedCount === 0"
          @click="todoStore.clearCompleted()"
        >
          Clear completed
        </button>
      </div>

      <ul class="todo-list">
        <li v-for="todo in filteredTodos" :key="todo.id" class="todo-card">
          <label class="todo-toggle">
            <input
              :checked="todo.completed"
              type="checkbox"
              @change="todoStore.toggleTodo(todo.id)"
            />
            <span class="checkmark" />
          </label>

          <div class="todo-content">
            <div class="todo-meta">
              <span class="priority-pill" :data-priority="todo.priority">
                {{ formatPriorityLabel(todo.priority) }}
              </span>
              <span v-if="todo.completed" class="status-pill">Done</span>
            </div>

            <input
              v-if="editingId === todo.id"
              v-model="editingTitle"
              class="todo-edit-input"
              type="text"
              maxlength="120"
              @blur="saveEditing(todo.id)"
              @keydown.enter.prevent="saveEditing(todo.id)"
              @keydown.esc.prevent="cancelEditing"
            />
            <button
              v-else
              type="button"
              class="todo-title"
              :class="{ completed: todo.completed }"
              @click="startEditing(todo.id, todo.title)"
            >
              {{ todo.title }}
            </button>
          </div>

          <button
            type="button"
            class="delete-button"
            aria-label="Delete task"
            @click="todoStore.removeTodo(todo.id)"
          >
            Remove
          </button>
        </li>

        <li v-if="filteredTodos.length === 0" class="empty-state">
          <h2>No tasks in this view</h2>
          <p>Add a task or switch filters to see the rest of your list.</p>
        </li>
      </ul>
    </section>
  </main>
</template>
