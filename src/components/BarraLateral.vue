<template>
    <div class="w-1/4 flex flex-col mx-4">
        <h1 class="text-2xl font-bold text-[#141212] mt-6">Muebles</h1>
        <h3 class="text-md text-[#141212]">Arrastra los muebles a la habitación para añadirlos</h3>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'sofa')">
            <div class="text-left">
                <h3 class="font-bold">Sofá</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'couch']" class="text-2xl" />
        </button>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'bed')">
            <div class="text-left">
                <h3 class="font-bold">Cama</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'bed']" class="text-2xl" />
        </button>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'table')">
            <div class="text-left">
                <h3 class="font-bold">Mesa</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'table']" class="text-2xl" />
        </button>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'chair')">
            <div class="text-left">
                <h3 class="font-bold">Silla</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'chair']" class="text-2xl" />
        </button>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'lamp')">
            <div class="text-left">
                <h3 class="font-bold">Lámpara</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'lightbulb']" class="text-2xl" />
        </button>
        <button
            class="bg-[#141212] text-white mt-3 px-4 py-4 rounded-md hover:bg-[#2a2a2a] m-2 cursor-pointer w-80 flex items-center justify-between"
            draggable="true" @dragstart="onDragStart($event, 'bar')">
            <div class="text-left">
                <h3 class="font-bold">Estantería</h3>
                <p class="text-sm opacity-50">Arrastra para añadir</p>
            </div>
            <font-awesome-icon :icon="['fas', 'book']" class="text-2xl" />
        </button>
        <div class="mt-3 bg-gray-200 text-black p-3 rounded-md">
            <h1 class="font-bold">Controles:</h1>
            <ul class="">
                <li class="">
                    - Arrastra y suelta los muebles para añadirlos a la habitación
                </li>
                <li class="">
                    - Haz clic y arrastra para mover los muebles
                </li>
                <li class="">
                    - Doble click para eliminar
                </li>
                <li class="">
                    - Click derecho + arrastrar: rotar vista
                </li>
                <li class="">
                    - Scroll: zoom
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup>
function onDragStart(event, type) {
    if (event.dataTransfer) {
        event.dataTransfer.setData('item-type', type);
        event.dataTransfer.effectAllowed = 'copy';
    }
}
</script>