import * as THREE from "./three.js"

const particles = []

export function createDashEffect(scene, player){

const geometry = new THREE.SphereGeometry(0.2,8,8)

const material = new THREE.MeshStandardMaterial({
color:0x00ffff,
transparent:true,
opacity:0.7
})

const particle = new THREE.Mesh(geometry,material)

particle.position.copy(player.mesh.position)
particle.position.y += 1.2

if(player.isRen){
particle.material.color.set(0xffc145)
}else if(player.isTen){
particle.material.color.set(0x57b8ff)
}else if(player.isZetsu){
particle.material.color.set(0x8d7cff)
}

particle.scale.setScalar(player.isAuraSprinting ? 1.35 : 1)

scene.add(particle)

particles.push({
mesh: particle,
life: 20
})

}

export function updateDashEffects(){

for(let i = particles.length - 1; i >= 0; i--){

const p = particles[i]

p.life--

p.mesh.position.y += 0.015
p.mesh.scale.multiplyScalar(0.92)
p.mesh.material.opacity *= 0.9

if(p.life <= 0){

p.mesh.parent.remove(p.mesh)
particles.splice(i,1)

}

}

}
