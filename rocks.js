import * as THREE from "./three.js"
import { addCollider } from "./collisionManager.js"
import { getTerrainHeight } from "./terrain.js"

export function createRocks(scene){

const rockCount = 80

for(let i = 0; i < rockCount; i++){

const size = Math.random() * 3 + 1

const geometry = new THREE.DodecahedronGeometry(size,0)

const material = new THREE.MeshStandardMaterial({
color: 0x555555,
roughness: 1
})

const rock = new THREE.Mesh(geometry, material)

const x = (Math.random() - 0.5) * 700
const z = (Math.random() - 0.5) * 700

const y = getTerrainHeight(x,z)

rock.position.set(x,y + size * 0.5,z)

scene.add(rock)

addCollider(rock)

}

}