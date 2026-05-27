<template>
  <div>
    <h1 class="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent mb-2">
      Gold Price Tracker
    </h1>
    <p class="text-xs text-slate-400 font-medium tracking-wider uppercase mb-8">INR Real-time Monitor</p>

    <div class="py-6 my-4 border-y border-slate-800/60 relative group">
      <div v-if="pending" class="animate-pulse flex flex-col items-center space-y-3 py-4">
        <div class="h-10 bg-slate-800 rounded w-3/4"></div>
        <div class="h-4 bg-slate-800 rounded w-1/2"></div>
      </div>

      <div v-else-if="error" class="text-rose-400 py-4 text-sm font-medium">
        ⚠️ Connection Error: Unable to sync market rate.
      </div>

      <div v-else-if="data" class="transition-all duration-300">
        <span class="text-xs font-semibold text-amber-400/80 tracking-widest uppercase block mb-1">Per Gram (24K)</span>
        <div class="text-5xl font-black text-slate-50 tracking-tight select-all">
          ₹{{ formatPrice(data.price) }}
        </div>
        <div class="mt-4 flex items-center justify-center gap-2">
          <span :class="[
            'text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider',
            data.status === 'cached' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
          ]">
            {{ data.status }}
          </span>
          <span class="text-xs text-slate-500 font-medium">
            Updated: {{ formatTime(data.lastUpdated) }}
          </span>
        </div>
      </div>
    </div>

    <button
      @click="refresh"
      :disabled="pending"
      class="w-full mt-4 py-3 px-4 bg-slate-800 hover:bg-slate-750 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-slate-200 font-semibold text-sm rounded-xl border border-slate-700 transition-all duration-200 shadow-lg hover:shadow-slate-900/50"
    >
      {{ pending ? 'Fetching Live Rates...' : 'Check Status' }}
    </button>
  </div>
</template>

<script setup>
const { data, pending, error, refresh } = await useFetch('/api/gold')

const formatPrice = (price) => {
  if (!price) return '0.00'
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(price)
}

const formatTime = (timestamp) => {
  if (!timestamp) return 'Never'
  return new Date(timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
</script>
