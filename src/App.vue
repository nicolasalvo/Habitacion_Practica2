<script setup>
import { ref } from 'vue';
import Header from "./components/Header.vue";
import BarraLateral from "./components/BarraLateral.vue";
import PrincipalContent from "./components/PrincipalContent.vue";

const principalRef = ref(null);

const onClearScene = () => {
  if (principalRef.value) {
    principalRef.value.clearAllFurniture();
  }
};
</script>

<template>
  <div class="h-screen flex flex-col">
    <Header @clear-scene="onClearScene" />
    <div class="flex flex-1 overflow-hidden">
      <BarraLateral />
      <PrincipalContent ref="principalRef" />
    </div>
  </div>
</template>

<style scoped></style>
