import * as THREE from "./three.js"
import { getBiomeAt, getTerrainHeight } from "./terrain.js"

export function createEnemy(scene,x,z){

const enemy = {}
const biome = getBiomeAt(x,z)
enemy.biome = biome

const biomeConfig = {
forest:{
health:90,
moveSpeed:2.4,
maxHits:4,
clothesColor:0x3f8f46,
pantsColor:0x314f2d,
hairColor:0x2c2019
},
plains:{
health:85,
moveSpeed:2.8,
maxHits:4,
clothesColor:0x9aa64a,
pantsColor:0x665f3b,
hairColor:0x3c2d20
},
desert:{
health:110,
moveSpeed:2.15,
maxHits:5,
clothesColor:0xcaa768,
pantsColor:0x8b6c44,
hairColor:0x5a4027
},
snow:{
health:120,
moveSpeed:2,
maxHits:5,
clothesColor:0xdce6f4,
pantsColor:0x8ea0bf,
hairColor:0x94a3b8
},
swamp:{
health:105,
moveSpeed:2.05,
maxHits:5,
clothesColor:0x5e6b3d,
pantsColor:0x37482b,
hairColor:0x26301f
},
battle:{
health:130,
moveSpeed:2.1,
maxHits:6,
clothesColor:0x8a3b31,
pantsColor:0x4d3534,
hairColor:0x181818
},
city:{
health:95,
moveSpeed:2.55,
maxHits:4,
clothesColor:0x5c6fa8,
pantsColor:0x3d4769,
hairColor:0x242424
}
}[biome]

enemy.health = biomeConfig.health
enemy.hitCount = 0
enemy.maxHits = biomeConfig.maxHits
enemy.dead = false
enemy.attackCooldown = 0
enemy.moveSpeed = biomeConfig.moveSpeed
enemy.walkTime = Math.random() * Math.PI * 2
enemy.hurtTimer = 0

// collider
enemy.radius = 0.8

/////////////////////////////
// MODELO
/////////////////////////////

enemy.mesh = new THREE.Group()
enemy.mesh.position.set(x,getTerrainHeight(x,z),z)

const skinMaterial = new THREE.MeshStandardMaterial({color:0xe0b08a})
const clothesMaterial = new THREE.MeshStandardMaterial({color:biomeConfig.clothesColor})
const pantsMaterial = new THREE.MeshStandardMaterial({color:biomeConfig.pantsColor})
enemy.clothesMaterial = clothesMaterial
enemy.pantsMaterial = pantsMaterial
enemy.baseClothesColor = biomeConfig.clothesColor
enemy.basePantsColor = biomeConfig.pantsColor

const torso = new THREE.Mesh(
new THREE.BoxGeometry(0.95,1.45,0.55),
clothesMaterial
)

torso.position.y = 1.55
enemy.mesh.add(torso)

const chest = new THREE.Mesh(
new THREE.BoxGeometry(0.8,0.5,0.58),
new THREE.MeshStandardMaterial({color:0xc73b3b})
)

chest.position.y = 1.75
enemy.mesh.add(chest)

const head = new THREE.Mesh(
new THREE.SphereGeometry(0.34,20,20),
skinMaterial
)

head.position.y = 2.58
enemy.mesh.add(head)

const hair = new THREE.Mesh(
new THREE.SphereGeometry(0.36,16,16,0,Math.PI * 2,0,Math.PI * 0.5),
new THREE.MeshStandardMaterial({color:biomeConfig.hairColor})
)

hair.position.y = 2.72
enemy.mesh.add(hair)

enemy.leftArm = new THREE.Mesh(
new THREE.CapsuleGeometry(0.14,0.72,6,10),
skinMaterial
)

enemy.leftArm.position.set(-0.67,1.55,0)
enemy.mesh.add(enemy.leftArm)

enemy.rightArm = new THREE.Mesh(
new THREE.CapsuleGeometry(0.14,0.72,6,10),
skinMaterial
)

enemy.rightArm.position.set(0.67,1.55,0)
enemy.mesh.add(enemy.rightArm)

enemy.leftLeg = new THREE.Mesh(
new THREE.CapsuleGeometry(0.16,0.9,6,10),
pantsMaterial
)

enemy.leftLeg.position.set(-0.23,0.58,0)
enemy.mesh.add(enemy.leftLeg)

enemy.rightLeg = new THREE.Mesh(
new THREE.CapsuleGeometry(0.16,0.9,6,10),
pantsMaterial
)

enemy.rightLeg.position.set(0.23,0.58,0)
enemy.mesh.add(enemy.rightLeg)

scene.add(enemy.mesh)

/////////////////////////////
// UPDATE
/////////////////////////////

enemy.update = function(player,enemies,delta){

if(enemy.dead) return

if(enemy.hurtTimer > 0){
enemy.hurtTimer -= delta
enemy.mesh.scale.setScalar(1 + enemy.hurtTimer * 0.18)
enemy.clothesMaterial.color.set(0xffe0a8)
enemy.pantsMaterial.color.set(0x5e6cff)
}else{
enemy.mesh.scale.setScalar(1)
enemy.clothesMaterial.color.set(enemy.baseClothesColor)
enemy.pantsMaterial.color.set(enemy.basePantsColor)
}

const dx =
player.mesh.position.x -
enemy.mesh.position.x

const dz =
player.mesh.position.z -
enemy.mesh.position.z

const dist =
Math.sqrt(dx*dx + dz*dz)

if(dist < 10 && dist > 0.001){

const step = Math.min(enemy.moveSpeed * delta,dist)

enemy.mesh.position.x += (dx / dist) * step
enemy.mesh.position.z += (dz / dist) * step
enemy.mesh.rotation.y = Math.atan2(dx,dz)

}

const playerPushDistance = player.radius + enemy.radius

if(dist < playerPushDistance && dist > 0.001){
const push = (playerPushDistance - dist) * 0.45
enemy.mesh.position.x -= (dx / dist) * push
enemy.mesh.position.z -= (dz / dist) * push
}

const isMoving = dist < 10 && dist > 1.5

if(isMoving){
enemy.walkTime += delta * 7
const swing = Math.sin(enemy.walkTime) * 0.55
enemy.leftLeg.rotation.x = swing
enemy.rightLeg.rotation.x = -swing
enemy.leftArm.rotation.x = -swing * 0.7
enemy.rightArm.rotation.x = swing * 0.7
}else{
enemy.leftLeg.rotation.x *= 0.8
enemy.rightLeg.rotation.x *= 0.8
enemy.leftArm.rotation.x *= 0.8
enemy.rightArm.rotation.x *= 0.8
}

// separación enemigos

enemy.mesh.position.y = getTerrainHeight(
enemy.mesh.position.x,
enemy.mesh.position.z
)

enemies.forEach(other=>{

if(other === enemy) return

const dx =
enemy.mesh.position.x -
other.mesh.position.x

const dz =
enemy.mesh.position.z -
other.mesh.position.z

const dist =
Math.sqrt(dx*dx + dz*dz)

if(dist < 1.5){

enemy.mesh.position.x += dx * 0.02
enemy.mesh.position.z += dz * 0.02

}

})

}

return enemy

}
