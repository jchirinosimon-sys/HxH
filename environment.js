import * as THREE from "./three.js"
import { getTerrainHeight } from "./terrain.js"
import { addCollider } from "./collisionManager.js"

export function createEnvironment(scene){

for(let i=0;i<80;i++){

const x = (Math.random() - 0.5) * 180
const z = (Math.random() - 0.5) * 180

const y = getTerrainHeight(x,z)

const trunk = new THREE.Mesh(
new THREE.CylinderGeometry(0.4,0.5,2),
new THREE.MeshStandardMaterial({color:0x8b4513})
)

trunk.position.set(x,y+1,z)

const leaves = new THREE.Mesh(
new THREE.SphereGeometry(1.5),
new THREE.MeshStandardMaterial({color:0x228b22})
)

leaves.position.set(x,y+2.5,z)

scene.add(trunk)
scene.add(leaves)

addCollider({
mesh: trunk,
radius: 1
})

}

for(let i=0;i<50;i++){

const x = (Math.random() - 0.5) * 180
const z = (Math.random() - 0.5) * 180

const y = getTerrainHeight(x,z)

const rock = new THREE.Mesh(
new THREE.DodecahedronGeometry(1),
new THREE.MeshStandardMaterial({color:0x777777})
)

rock.position.set(x,y+0.5,z)

scene.add(rock)

addCollider({
mesh: rock,
radius: 1
})

}

}