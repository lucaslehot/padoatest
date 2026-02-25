<template>
  <div class="bg-slate-950 text-slate-50 relative">
    <!-- Glow background - extends with content -->
    <div
      class="pointer-events-none absolute inset-0 -z-10 opacity-60"
      style="min-height: 100vh;"
      aria-hidden="true"
    >
      <div class="absolute top-0 right-10 h-72 w-72 rounded-full bg-blue-500 blur-3xl" />
      <div class="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-purple-600 blur-3xl" />
    </div>
    
    <div class="relative max-w-5xl mx-auto px-4 py-10 min-h-screen">

      <!-- Header -->
      <header class="mb-10">
        <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-blue-100 mb-4">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
          Connected to Node.js + Pinecone
        </div>
        <h1 class="text-3xl md:text-4xl font-semibold tracking-tight text-slate-50">
          Pathology finder
        </h1>
        <p class="mt-3 max-w-2xl text-sm md:text-base text-slate-300">
          Run a query against your Pinecone index. Adjust the minimum score to filter results by relevance,
          then inspect the raw matches returned by the API. If you don't find the pathology you're looking for, add it to the index.
        </p>
      </header>

      <div class="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-start">
        <!-- Form Section -->
        <div class="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg shadow-black/40 backdrop-blur">
          <h2 class="text-lg font-semibold text-slate-50 mb-2">Submit query</h2>
          <p class="text-xs text-slate-400 mb-5">
            Use natural language. The backend will create an embedding with OpenAI and query Pinecone.
          </p>

          <form @submit.prevent="pineconeQuery" class="space-y-4">
            <div>
              <label class="flex items-center justify-between text-xs font-medium text-slate-300 mb-1.5">
                <span>Minimum score</span>
                <span class="text-[11px] text-slate-400">
                  Current: <span class="font-semibold text-slate-200">{{ form.minScore }}</span>
                </span>
              </label>
              <div class="flex items-center gap-3">
                <input 
                  v-model="form.minScore"
                  type="number"
                  :min="0"
                  :max="1"
                  step="0.01"
                  required
                  class="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-inner focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                >
                <div class="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
                    :style="{ width: `${form.minScore * 100}%` }"
                  />
                </div>
              </div>
              <p class="mt-1 text-[11px] text-slate-400">
                Higher scores mean stricter matching (fewer but more relevant results).
              </p>
            </div>  

            <div>
              <label class="block text-xs font-medium text-slate-300 mb-1.5">Query</label>
              <input 
                v-model="form.query"
                type="text" 
                required 
                placeholder="e.g. Explain the onboarding process for new customers"
                class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 shadow-inner placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
            </div>

            <button 
              type="submit" 
              :disabled="submitting"
              class="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/40 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:shadow-none"
            >
              <span v-if="submitting" class="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-transparent"></span>
              <span>{{ submitting ? 'Running query...' : 'Run query' }}</span>
            </button>
          </form>
        </div>

        <!-- Results Section -->
        <div class="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-lg shadow-black/40 backdrop-blur min-h-[220px]">
          <h2 class="text-lg font-semibold text-slate-50 mb-2">Results</h2>
          <p class="text-xs text-slate-400 mb-4">
            Matching pathologies from Pinecone, filtered by your minimum score.
          </p>

          <div v-if="queryResult" class="space-y-3 text-xs">
            <div class="flex items-center justify-between gap-2">
              <div class="space-y-1">
                <p class="text-[11px] uppercase tracking-wide text-slate-500">
                  Results for
                </p>
                <p class="text-xs font-medium text-slate-100 line-clamp-2">
                  “{{ lastQuery }}”
                </p>
                <p class="text-emerald-400 font-medium">
                  {{ queryResult.message }}
                </p>
              </div>
              <p class="text-[11px] text-slate-500 shrink-0">
                {{ queryResult.timestamp }}
              </p>
            </div>

            <div v-if="matches.length" class="mt-2 space-y-3 max-h-72 overflow-auto pr-1">
              <div
                v-for="(match, index) in matches"
                :key="match.id || index"
                :class="[
                  'rounded-xl p-3 flex flex-col gap-2 border',
                  index === 0
                    ? 'border-amber-300/80 bg-amber-100/10 shadow-lg shadow-amber-500/30'
                    : 'border-slate-800 bg-slate-950/60'
                ]"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-slate-50 flex items-center gap-1.5">
                      <span
                        v-if="index === 0"
                        class="inline-flex items-center justify-center h-4 w-4 rounded-full bg-amber-400 text-[10px] text-slate-950 font-bold"
                        aria-label="Top result"
                      >
                        ★
                      </span>
                      {{ match.metadata?.pathology || 'Unknown pathology' }}
                    </p>
                    <p class="mt-1 text-[11px] text-slate-400">
                      {{ match.metadata?.description || 'No description available.' }}
                    </p>
                  </div>
                  <div class="text-right shrink-0">
                    <p class="text-[10px] uppercase tracking-wide text-slate-500">Score</p>
                    <p class="text-sm font-semibold text-emerald-400">
                      {{ typeof match.score === 'number' ? match.score.toFixed(3) : '—' }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="mt-4 space-y-4">
              <p class="text-[11px] text-slate-500">
                No matches above this score. Add this as a new pathology:
              </p>
              
              <!-- Add Pathology Form -->
              <div class="rounded-lg border border-slate-700 bg-slate-950/60 p-4 space-y-3">
                <div>
                  <label class="block text-[11px] font-medium text-slate-300 mb-1.5">
                    Pathology Name
                  </label>
                  <input 
                    v-model="newPathology.pathology"
                    type="text" 
                    required
                    placeholder="e.g. Migraine"
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-inner placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                </div>
                <div>
                  <label class="block text-[11px] font-medium text-slate-300 mb-1.5">
                    Description
                  </label>
                  <textarea 
                    v-model="newPathology.description"
                    required
                    rows="3"
                    placeholder="Describe the pathology..."
                    class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-inner placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  ></textarea>
                </div>
                <button 
                  @click="addPathology"
                  :disabled="upserting || !newPathology.pathology || !newPathology.description"
                  class="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/40 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:shadow-none"
                >
                  <span v-if="upserting" class="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-transparent"></span>
                  <span>{{ upserting ? 'Adding...' : 'Add to Pinecone' }}</span>
                </button>
                <p v-if="upsertResult" class="text-xs" :class="upsertResult.success ? 'text-emerald-400' : 'text-red-400'">
                  {{ upsertResult.message }}
                </p>
              </div>
            </div>
          </div>

          <div v-else class="flex h-full min-h-[160px] items-center justify-center text-xs text-slate-500">
            <p>No results yet. Run a query to see matches.</p>
          </div>
        </div>
      </div>

      <!-- Available Pathologies Section -->
      <div class="mt-8 rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg shadow-black/40 backdrop-blur">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-lg font-semibold text-slate-50">Available Pathologies</h2>
            <p class="text-xs text-slate-400 mt-1">
              {{ pathologies.length }} pathologies available in Pinecone
            </p>
          </div>
          <button
            @click="showAllPathologies = !showAllPathologies"
            class="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            <span>{{ showAllPathologies ? 'Hide' : 'Show' }} all</span>
            <svg 
              class="w-4 h-4 transition-transform" 
              :class="{ 'rotate-180': showAllPathologies }"
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <div v-if="showAllPathologies" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-auto pr-2">
          <div
            v-for="(pathology, index) in pathologies"
            :key="index"
            class="rounded-lg border border-slate-800 bg-slate-950/60 p-3 hover:border-slate-700 transition"
          >
            <h3 class="text-sm font-semibold text-slate-50 mb-1.5">
              {{ pathology.pathology }}
            </h3>
            <p class="text-[11px] text-slate-400 line-clamp-3">
              {{ pathology.description }}
            </p>
          </div>
        </div>
        <div v-else class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          <div
            v-for="(pathology, index) in pathologies.slice(0, 12)"
            :key="index"
            class="rounded-lg border border-slate-800 bg-slate-950/60 p-2 text-center"
          >
            <p class="text-xs font-medium text-slate-300">
              {{ pathology.pathology }}
            </p>
          </div>
          <div 
            v-if="pathologies.length > 12"
            class="rounded-lg border border-slate-800 bg-slate-950/60 p-2 text-center flex items-center justify-center"
          >
            <p class="text-xs font-medium text-slate-400">
              +{{ pathologies.length - 12 }} more
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import pathologiesData from './pathologies.json'

// Build API base URL from env for deployment, fallback to relative /api in dev
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const apiBase = API_BASE || ''
const apiEndpoint = apiBase ? `${apiBase}/api` : '/api'

const form = ref({
  minScore: 0.9,
  query: ''
})

const submitting = ref(false)
const queryResult = ref(null)
const matches = ref([])
const lastQuery = ref('')
const upserting = ref(false)
const newPathology = ref({
  pathology: '',
  description: ''
})
const upsertResult = ref(null)
const pathologies = ref(pathologiesData)
const showAllPathologies = ref(false)

const pineconeQuery = async () => {
  submitting.value = true
  queryResult.value = null
  matches.value = []
  upsertResult.value = null
  newPathology.value = { pathology: '', description: '' }
  
  try {
    lastQuery.value = form.value.query
    const response = await fetch(`${apiEndpoint}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: form.value.query, minScore: form.value.minScore })
    })
    
    const data = await response.json()
    if (data.success) {
      queryResult.value = data
      matches.value = Array.isArray(data.data) ? data.data : []
      form.value.query = ''
    } else {
      queryResult.value = { message: `Error: ${data.error}`, data: {} }
    }
  } catch (error) {
    queryResult.value = { message: `Error: ${error.message}`, data: {} }
  } finally {
    submitting.value = false
  }
}

const addPathology = async () => {
  if (!newPathology.value.pathology || !newPathology.value.description) {
    return
  }

  upserting.value = true
  upsertResult.value = null

  try {
    const response = await fetch(`${apiEndpoint}/upsert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        pathology: newPathology.value.pathology,
        description: newPathology.value.description
      })
    })

    const data = await response.json()
    if (data.success) {
      upsertResult.value = {
        success: true,
        message: `✓ Added "${data.data.pathology}" to Pinecone`
      }
      // Clear form
      newPathology.value = { pathology: '', description: '' }
      // Optionally re-run the query to show the new result
      setTimeout(() => {
        pineconeQuery()
      }, 1000)
    } else {
      upsertResult.value = {
        success: false,
        message: `Error: ${data.error}`
      }
    }
  } catch (error) {
    upsertResult.value = {
      success: false,
      message: `Error: ${error.message}`
    }
  } finally {
    upserting.value = false
  }
}
</script>
