import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class Bed {
    constructor(scene) {
        this.scene = scene;
        this.loader = new GLTFLoader();
        this.model = null;
    }

    async load(position = { x: 0, y: 0, z: 0 }) {
        return new Promise((resolve, reject) => {
            if (this.model) {
                const clone = this.model.clone();
                clone.position.set(position.x, position.y, position.z);
                this.scene.add(clone);
                resolve(clone);
                return;
            }

            this.loader.load(
                '/models/bed.glb',
                (gltf) => {
                    this.model = gltf.scene;
                    this.model.scale.set(1.5, 1.5, 1.5);
                    this.model.traverse((child) => {
                        if (child.isMesh) {
                            child.castShadow = true;
                            child.receiveShadow = true;
                        }
                    });

                    this.model.position.set(position.x, 0.3, position.z);

                    this.scene.add(this.model);
                    resolve(this.model);
                },
                undefined,
                (error) => {
                    console.error('An error happened loading the bed model:', error);
                    reject(error);
                }
            );
        });
    }
}
