<template>
  <div>
    <h2>🧩 Memory Matrix Game</h2>

    <div v-if="!gameStarted">
      <p>Difficulty: {{ difficulty }}</p>
      <button @click="startGame">Start Round</button>
      <button @click="toggleScores">Show Scores</button>

      <div v-if="showScores" class="score-board">
        <p>🏆 Highest Score: {{ highestScore }}</p>
        <p>🎯 Last Score: {{ score }}</p>
      </div>
    </div>

    <div v-else>
      <p>⏱️ Time Left: {{ timeLeft }}s</p>

      <div class="grid" :style="gridStyle">
        <div
          v-for="(cell, index) in grid"
          :key="index"
          class="cell"
          :class="{ active: cell.active, selected: cell.selected }"
          @click="selectCell(index)"
        ></div>
      </div>

      <p v-if="showResult">Score: {{ score }} / {{ activeCells.length }}</p>
      <button v-if="showResult" @click="nextRound">Next Round</button>
      <button v-if="showResult" @click="toggleScores">Show Scores</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';

const difficulty = ref(3);
const gridSize = computed(() => difficulty.value + 2);
const grid = ref([]);
const activeCells = ref([]);
const score = ref(0);
const highestScore = ref(parseInt(localStorage.getItem('highestScore')) || 0);
const gameStarted = ref(false);
const showResult = ref(false);
const showScores = ref(false);
const timeLeft = ref(10); // 10 seconds
let timer = null;
let revealTime = 1000;

const gridStyle = computed(() => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${gridSize.value}, 50px)`,
  gap: '8px',
  justifyContent: 'center',
  margin: '1rem auto'
}));

function startGame() {
  gameStarted.value = true;
  showResult.value = false;
  showScores.value = false;
  score.value = 0;
  timeLeft.value = 10;

  // initialize grid
  grid.value = Array.from({ length: gridSize.value ** 2 }, () => ({
    active: false,
    selected: false
  }));

  // pick random active cells
  const totalActive = difficulty.value + 2;
  activeCells.value = [];
  while (activeCells.value.length < totalActive) {
    const idx = Math.floor(Math.random() * grid.value.length);
    if (!activeCells.value.includes(idx)) activeCells.value.push(idx);
  }

  activeCells.value.forEach(i => (grid.value[i].active = true));

  // reveal pattern briefly
  setTimeout(() => {
    grid.value.forEach(cell => (cell.active = false));
    startTimer();
  }, revealTime);
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(() => {
    timeLeft.value--;
    if (timeLeft.value <= 0) {
      clearInterval(timer);
      endRound();
    }
  }, 1000);
}

function selectCell(index) {
  if (showResult.value || timeLeft.value <= 0) return;

  const cell = grid.value[index];
  if (cell.selected) return;

  cell.selected = true;

  if (activeCells.value.includes(index)) score.value++;
  else score.value = Math.max(0, score.value - 1);

  if (activeCells.value.every(i => grid.value[i].selected)) {
    clearInterval(timer);
    endRound();
  }
}

function endRound() {
  showResult.value = true;
  updateHighestScore();
}

function updateHighestScore() {
  if (score.value > highestScore.value) {
    highestScore.value = score.value;
    localStorage.setItem('highestScore', score.value);
  }
}

function nextRound() {
  difficulty.value++;
  gameStarted.value = false;
  clearInterval(timer);
}

function toggleScores() {
  showScores.value = !showScores.value;
}

onUnmounted(() => clearInterval(timer));
</script>

<style scoped>
.grid {
  margin-top: 1rem;
}
.cell {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  background: #2c2c2c;
  transition: 0.3s;
  cursor: pointer;
}
.cell.active {
  background: #4caf50;
}
.cell.selected {
  background: #2196f3;
}
button {
  margin: 0.5rem;
  background: #ff4081;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
}
button:hover {
  background: #f50057;
}
.score-board {
  margin-top: 1rem;
  background: #333;
  color: #fff;
  padding: 1rem;
  border-radius: 8px;
}
</style>
