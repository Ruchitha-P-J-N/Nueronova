<template>
  <div class="app">
    <h1>🧠 NeuroNova - Memory Matrix</h1>
    <MemoryMatrix />
  </div>
</template>

<script setup>
import MemoryMatrix from './components/MemoryMatrix.vue';
</script>

<style>
body {
  background: #121212;
  color: white;
  font-family: Arial, sans-serif;
  text-align: center;
  margin: 0;
  padding: 2rem;
}
.app h1 {
  margin-bottom: 1rem;
}
</style>
