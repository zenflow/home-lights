<script setup lang="ts">
const patterns = useFetch('/api/patterns')

async function activatePattern(id: string) {
  await $fetch(`/api/patterns/${id}/activate`, { method: 'POST' })
  await patterns.refresh()
}

async function deactivatePattern() {
  await $fetch(`/api/patterns/deactivate`, { method: 'POST' })
  await patterns.refresh()
}

</script>

<template>
  <h1>Lights</h1>
  <h2>Patterns</h2>
  <ol>
    <li v-for="pattern in patterns.data.value" :key="pattern.id">
      <span :style="{ fontWeight: pattern.active ? 'bold' : 'normal' }">
        {{ pattern.name }}
      </span>
      &nbsp;
      <button v-if="pattern.active" @click="deactivatePattern()">Deactivate</button>
      <button v-else @click="activatePattern(pattern.id)">Activate</button>
    </li>
  </ol>
</template>

<style scoped>
li, button {
  font-size: x-large;
}
</style>
