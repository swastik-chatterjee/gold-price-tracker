<template>
  <div class="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans">

    <header class="text-center mb-12">
      <h1 class="text-5xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-yellow-200 via-gold to-yellow-600 bg-clip-text text-transparent">
        Gold Portfolio Tracker
      </h1>
      <p class="text-gray-400 text-sm">Real-time valuation in INR (Updated every 8 hours)</p>
    </header>

    <main class="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl p-8 backdrop-blur-sm">

      <div v-if="pending" class="flex justify-center items-center h-32">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>

      <div v-else-if="error" class="text-red-400 text-center bg-red-900/20 p-4 rounded-lg border border-red-900/50">
        Failed to load current price. Please try again later.
      </div>

      <div v-else class="space-y-8">
        <div class="text-center pb-6 border-b border-gray-800">
          <p class="text-gray-400 mb-1 uppercase tracking-wider text-xs font-semibold">Live Price (Per Gram)</p>
          <p class="text-4xl font-light text-white">
            ₹{{ formatNumber(data?.price || 0) }}
          </p>
          <p class="text-xs text-gray-500 mt-2">
            Last updated: {{ formatTime(data?.lastUpdated) }}
          </p>
        </div>

        <div class="space-y-4">
          <label for="gold-amount" class="block text-sm font-medium text-gray-300">
            How much gold do you own? (Grams)
          </label>
          <div class="relative">
            <input
              id="gold-amount"
              v-model="userGrams"
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g., 50"
              class="w-full bg-gray-950 border border-gray-700 rounded-xl py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
            />
            <span class="absolute right-4 top-3.5 text-gray-500 text-sm font-medium">g</span>
          </div>
        </div>

        <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700 shadow-inner">
          <p class="text-gray-400 text-sm font-medium mb-1">Your Portfolio Value</p>
          <p class="text-3xl font-bold text-gold">
            ₹{{ formatNumber(portfolioValue) }}
          </p>
        </div>
      </div>
    </main>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// Fetch data from our Nitro backend using Nuxt's built-in isomorphic fetch
const { data, pending, error } = await useFetch('/api/gold');

// Reactive user input
const userGrams = ref<number | ''>('');

// Calculate portfolio value dynamically
const portfolioValue = computed(() => {
  const grams = typeof userGrams.value === 'number' ? userGrams.value : 0;
  const currentPrice = data.value?.price || 0;
  return grams * currentPrice;
});

// Utility to format currency with Indian comma styling
const formatNumber = (num: number) => {
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

// Utility to format timestamp to local readable time
const formatTime = (timestamp?: number) => {
  if (!timestamp) return 'Unknown';
  return new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });
};
</script>
