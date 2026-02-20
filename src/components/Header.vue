<template>
    <header>
        <div class="flex justify-between border-b border-[#141212]">
            <div class="m-3">
                <h1 class="text-2xl font-bold text-[#141212]">Diseñador de Habitaciones 3D</h1>
                <h2 class="text-md text-[#141212]">Crea y personaliza tu espacio ideal</h2>
            </div>
            <div class="m-3">
                <button @click="clearScene"
                    class="bg-[#DE3E3E] text-white px-4 py-2 rounded-md hover:bg-[#C75656] m-2"><font-awesome-icon
                        :icon="['fas', 'trash']" /> Limpiar
                    Todo</button>
            </div>
        </div>
    </header>
</template>
<script setup>
const emit = defineEmits(['clear-scene']);

function clearScene() {
    emit('clear-scene');
}
</script>