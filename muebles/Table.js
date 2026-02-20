import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class Table {
    constructor(scene) {
        this.scene = scene;
        this.model = null;
    }

    async load(position = { x: 0, y: 0, z: 0 }) {
        return new Promise((resolve, reject) => {
            if (this.model) {
                const clone = this.model.clone();
                clone.position.set(position.x, position.y, position.z);
                this.scene.add(clone);
                resolve(clone);
            } else {
                const loader = new GLTFLoader();
                loader.load(
                    '/models/industrial_table.glb',
                    (gltf) => {
                        this.model = gltf.scene;
                        this.model.scale.set(1.5, 1.5, 1.5);
                        this.model.traverse((child) => {
                            if (child.isMesh) {
                                child.castShadow = true;
                                child.receiveShadow = true;
                            }
                        });
                        this.model.position.set(position.x, position.y, position.z);
                        this.scene.add(this.model);
                        resolve(this.model);
                    },
                    undefined,
                    (error) => {
                        console.error(error);
                        reject(error);
                    }
                );
            }
        });
    }
}