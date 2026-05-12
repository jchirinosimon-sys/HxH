import * as THREE from "./three.js"
import { addXP } from "./playerStats.js"

let attackCooldown = 0
let attackTimer = 0
let attackHits = new WeakSet()
let comboTimer = 0
const forward = new THREE.Vector3()
const offset = new THREE.Vector3()

export function attack(player){

if(!player) return

if(attackCooldown > 0) return

if(typeof player.lookAngle === "number"){
player.mesh.rotation.y = player.lookAngle
}

if(comboTimer > 0){
player.attackCombo = (player.attackCombo % 3) + 1
}else{
player.attackCombo = 1
}

attackCooldown = player.attackCombo === 3 ? 0.35 : 0.22
attackCooldown /= player.comboSpeedMultiplier || 1
attackTimer = 0.16
comboTimer = 0.45

attackHits = new WeakSet()

window.playerAttacking = true

}

function getAttackDamage(player){

let damage = player.attackPower + (player.attackPowerBonus || 0)

if(player.attackCombo === 2){
damage += 10
}

if(player.attackCombo === 3){
damage += 20
}

if(player.isRen && player.nen >= 8 * (player.nenCostMultiplier || 1) * (player.nenEfficiencyMultiplier || 1)){
damage += 18
player.nen -= 8 * (player.nenCostMultiplier || 1) * (player.nenEfficiencyMultiplier || 1)
}

if(player.isTen){
damage += 6
}

if(player.isZetsu){
damage -= 8
}

return Math.max(8,damage)

}

function hitEnemies(player,enemies){

if(player.lookDirection){
forward.set(
player.lookDirection.x,
0,
player.lookDirection.z
).normalize()
}else{
forward.set(0,0,1)
forward.applyQuaternion(player.mesh.quaternion)
}

enemies.forEach(enemy=>{

if(enemy.dead || attackHits.has(enemy)) return

offset.copy(enemy.mesh.position)
offset.sub(player.mesh.position)

const distance = offset.length()

if(distance > 2.8 + (player.attackRangeBonus || 0)) return

offset.normalize()

const angle = forward.dot(offset)

if(angle < 0.2) return

attackHits.add(enemy)
enemy.hitCount += 1
enemy.health -= getAttackDamage(player)
enemy.hurtTimer = 0.18 + (player.stunBonus || 0)

if(player.knockbackBonus){
enemy.mesh.position.x += offset.x * player.knockbackBonus
enemy.mesh.position.z += offset.z * player.knockbackBonus
}

if(player.nenLeechAmount){
player.nen = Math.min(player.maxNen,player.nen + player.nenLeechAmount)
}

if(enemy.health <= 0 || enemy.hitCount >= enemy.maxHits){
enemy.health = 0
enemy.mesh.visible = false
enemy.dead = true
addXP(25)
}

})

}

function updateEnemyDamage(player,enemies,delta){

enemies.forEach(enemy=>{

if(enemy.dead) return

enemy.attackCooldown -= delta

const dx =
player.mesh.position.x -
enemy.mesh.position.x

const dz =
player.mesh.position.z -
enemy.mesh.position.z

const distance =
Math.sqrt(dx*dx + dz*dz)

if(distance > 1.8 || enemy.attackCooldown > 0) return

let damage = 4

if(player.isTen){
damage -= 3
}

damage -= player.nenDefenseBonus || 0

if(player.isRen){
damage += 2
}

if(player.isZetsu){
damage += 5
}

player.health -= Math.max(1,damage)
player.hurtCooldown = 0.25
enemy.attackCooldown = 1

if(player.health <= 0){
player.health = 0
player.isDead = true
}

})

}

export function updateCombat(player,enemies,delta){

attackCooldown -= delta
comboTimer -= delta

if(player.isDead){
window.playerAttacking = false
return
}

if(attackTimer > 0){
attackTimer -= delta
hitEnemies(player,enemies)
}else{
window.playerAttacking = false

if(comboTimer <= 0){
player.attackCombo = 0
}
}

updateEnemyDamage(player,enemies,delta)

}
