<template>
    <div class="flex-1 bg-gray-100 p-4 h-full overflow-hidden flex flex-col">
        <div ref="containerRef" class="flex-1 w-full bg-white rounded-lg shadow-md overflow-hidden relative">
            <canvas ref="canvasRef" class="block w-full h-full outline-none"></canvas>

            <div
                class="absolute bottom-4 left-4 bg-white/80 p-2 rounded shadow backdrop-blur-sm pointer-events-none select-none">
                <p class="text-xs font-mono text-gray-700">Muebles en la habitación: {{ furniture.length }}</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, toRaw } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Bed } from '../../muebles/Bed.js';
import { Bar } from '../../muebles/Bar.js';
import { Table } from '../../muebles/Table.js';
import { Lamp } from '../../muebles/Lamp.js';
import { Sofa } from '../../muebles/Sofa.js';
import { Chair } from '../../muebles/Chair.js';

const containerRef = ref(null);
const canvasRef = ref(null);
const furniture = ref([]);

let scene, camera, renderer, controls;
let animationId;
let raycaster, pointer;
let plane;
let selectedObject = null;
let offset = new THREE.Vector3();
let isDragging = false;
let isRotating = false;
let lastMouseX = 0;

function initThree() {
    if (!canvasRef.value || !containerRef.value) return;

    // 1. Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f5f5);

    const width = containerRef.value.clientWidth;
    const height = containerRef.value.clientHeight;

    // 2. Camera
    camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(2, 13, 12);

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.value,
        antialias: true
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 50;
    controls.maxPolarAngle = Math.PI / 2;
    controls.mouseButtons = {
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN
    }

    // 5. Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 50;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);

    // 6. Environment
    const gridHelper = new THREE.GridHelper(50, 50, 0xbbbbbb, 0xdddddd);
    scene.add(gridHelper);

    // 7. Room Structure
    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    // Suelo
    const floorGeo = new THREE.PlaneGeometry(10, 10);
    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x8d7a64,
        side: THREE.FrontSide,
        roughness: 0.8
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    floor.receiveShadow = true;
    floor.userData = { isFloor: true }; // Mark as floor for raycasting
    roomGroup.add(floor);

    // Paredes
    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x999999,
        side: THREE.DoubleSide
    });
    const wallHeight = 4;
    const wallThickness = 0.2;

    // Back
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, wallHeight, wallThickness), wallMat);
    backWall.position.set(0, wallHeight / 2, -5 - wallThickness / 2);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    roomGroup.add(backWall);

    // Left
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, wallHeight, 10), wallMat);
    leftWall.position.set(-5 - wallThickness / 2, wallHeight / 2, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    roomGroup.add(leftWall);

    // Right
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, wallHeight, 10), wallMat);
    rightWall.position.set(5 + wallThickness / 2, wallHeight / 2, 0);
    rightWall.receiveShadow = true;
    rightWall.castShadow = true;
    roomGroup.add(rightWall);


    // Interaction Setup
    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // Horizontal plane at y=0

    animate();
}

function animate() {
    animationId = requestAnimationFrame(animate);
    if (controls) controls.update();
    renderer.render(scene, camera);
}

// Drag from Sidebar
function onDragOver(event) {
    event.preventDefault(); // Allow drop
}

async function onDrop(event) {
    event.preventDefault();
    const type = event.dataTransfer.getData('item-type');

    // Generic loading helper could be better, but explicit for now
    let ModelClass = null;
    if (type === 'bed') ModelClass = Bed;
    if (type === 'bar') ModelClass = Bar;
    if (type === 'table') ModelClass = Table;
    if (type === 'lamp') ModelClass = Lamp;
    if (type === 'sofa') ModelClass = Sofa;
    if (type === 'chair') ModelClass = Chair;

    if (ModelClass) {
        const item = new ModelClass(scene);

        // Calculate drop position
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        const intersects = raycaster.intersectObjects(scene.children, true);

        let position = { x: 0, y: 0, z: 0 };

        // Find intersection with floor
        const floorHit = intersects.find(hit => hit.object.userData.isFloor || hit.object.geometry instanceof THREE.PlaneGeometry);
        if (floorHit) {
            position = floorHit.point;
        }

        try {
            const model = await item.load(position);
            model.userData.draggable = true; // Mark as draggable
            furniture.value.push(model);
        } catch (e) {
            console.error(e);
        }
    }
}

// Interaction Logic
function getIntersects(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(scene.children, true);
}

function getDraggableRoot(intersect) {
    let object = intersect.object;
    // Traverse up to find the root draggable object
    while (object.parent && object.parent !== scene && !object.userData.draggable) {
        object = object.parent;
    }
    return object.userData.draggable ? object : null;
}

function onMouseDown(event) {

    const intersects = getIntersects(event);

    if (intersects.length > 0) {
        const object = getDraggableRoot(intersects[0]);

        if (object) {
            controls.enabled = false; // Disable orbit controls
            selectedObject = object;

            if (event.button === 2) { // Right Click
                isRotating = true;
                lastMouseX = event.clientX;
            } else if (event.button === 0) { // Left Click
                isDragging = true;
                // Calculate offset
                if (raycaster.ray.intersectPlane(plane, new THREE.Vector3())) {
                    const intersection = new THREE.Vector3();
                    raycaster.ray.intersectPlane(plane, intersection);
                    offset.copy(intersection).sub(selectedObject.position);
                }
            }
        }
    }
}

function onMouseMove(event) {
    event.preventDefault();

    if (isRotating && selectedObject) {
        const deltaX = event.clientX - lastMouseX;
        selectedObject.rotation.y += deltaX * 0.01;
        lastMouseX = event.clientX;
    }

    if (isDragging && selectedObject) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const intersection = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(plane, intersection)) {
            // Apply offset and update position
            const newPos = intersection.sub(offset);

            // Constrain to room area
            newPos.x = Math.max(-4.5, Math.min(4.5, newPos.x));
            newPos.z = Math.max(-4.5, Math.min(4.5, newPos.z));

            // Keep Y pos (assuming it was correct from loading)
            newPos.y = selectedObject.position.y;

            selectedObject.position.set(newPos.x, newPos.y, newPos.z);
        }
    }
}

function onMouseUp(event) {
    isDragging = false;
    isRotating = false;
    selectedObject = null;
    controls.enabled = true;
}

function onDblClick(event) {
    const intersects = getIntersects(event);
    if (intersects.length > 0) {
        const object = getDraggableRoot(intersects[0]);
        if (object) {
            // Remove from scene
            scene.remove(object);

            // Remove from array
            furniture.value = furniture.value.filter(item => item.uuid !== object.uuid);

            // Cleanup
            object.traverse((child) => {
                if (child.isMesh) {
                    child.geometry.dispose();
                    if (Array.isArray(child.material)) {
                        child.material.forEach(m => m.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
        }
    }
}

function onContextMenu(event) {
    // Prevent default context menu only if we are interacting with 3D canvas
    event.preventDefault();
}

function onWindowResize() {
    if (!containerRef.value || !camera || !renderer) return;

    const width = containerRef.value.clientWidth;
    const height = containerRef.value.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

onMounted(() => {
    initThree();
    window.addEventListener('resize', onWindowResize);

    if (renderer && renderer.domElement) {
        renderer.domElement.addEventListener('mousedown', onMouseDown);
        renderer.domElement.addEventListener('mousemove', onMouseMove);
        renderer.domElement.addEventListener('mouseup', onMouseUp);
        renderer.domElement.addEventListener('dblclick', onDblClick);
        renderer.domElement.addEventListener('contextmenu', onContextMenu);

        // Drag and Drop
        renderer.domElement.addEventListener('dragover', onDragOver);
        renderer.domElement.addEventListener('drop', onDrop);
    }
});

onUnmounted(() => {
    window.removeEventListener('resize', onWindowResize);
    cancelAnimationFrame(animationId);

    if (renderer) {
        renderer.domElement.removeEventListener('mousedown', onMouseDown);
        renderer.domElement.removeEventListener('mousemove', onMouseMove);
        renderer.domElement.removeEventListener('mouseup', onMouseUp);
        renderer.domElement.removeEventListener('dblclick', onDblClick);
        renderer.domElement.removeEventListener('contextmenu', onContextMenu);
        renderer.domElement.removeEventListener('dragover', onDragOver);
        renderer.domElement.removeEventListener('drop', onDrop);
        renderer.dispose();
        if (controls) controls.dispose();
    }
});

function clearAllFurniture() {
    furniture.value.forEach(proxyObject => {
        const object = toRaw(proxyObject);
        // Remove from scene
        scene.remove(object);

        // Cleanup memory
        object.traverse((child) => {
            if (child.isMesh) {
                child.geometry.dispose();
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        });
    });

    // Reset references
    furniture.value = [];
    selectedObject = null;
    isDragging = false;
    isRotating = false;
}

defineExpose({
    clearAllFurniture
});
</script>

<style scoped></style>