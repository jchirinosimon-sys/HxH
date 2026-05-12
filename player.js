import * as THREE from "./three.js"
import { getTerrainHeight } from "./terrain.js"
import { getPlayerStats } from "./playerStats.js"

export function createPlayer(scene){

const player = {}
const stats = getPlayerStats()

player.level = stats.level
player.xp = stats.xp
player.xpToNext = stats.xpToNext
player.health = stats.health
player.maxHealth = stats.maxHealth
player.nen = stats.maxAura
player.maxNen = stats.maxAura
player.nenRegen = 0.08
player.attackPower = 25
player.defense = 2
player.isDead = false
player.isTen = false
player.isRen = false
player.isZetsu = false
player.nenState = "Normal"
player.hurtCooldown = 0
player.levelUpMessage = ""
player.levelUpTimer = 0
player.abilities = []
player.displayName = stats.displayName || "Hunter"
player.nenType = stats.nenType || null
player.waterDivinationResult = stats.waterDivinationResult || ""
player.showNenTest = false

/////////////////////////////
// FISICAS
/////////////////////////////

player.velocityY = 0
player.onGround = false

player.radius = 0.8
player.height = 2

/////////////////////////////
// ANIMACION
/////////////////////////////

player.walkTime = 0
player.isMoving = false
player.attackAnimTime = 0
player.attackCombo = 0
player.isAuraSprinting = false
player.trailCooldown = 0
player.qSprintLocked = false
player.idleTime = 0
player.landingTimer = 0
player.wasOnGround = false
player.specialAbilityType = ""
player.specialAbilityTimer = 0
player.spawnPoint = {
x: stats.spawnPosition?.x ?? 12,
z: stats.spawnPosition?.z ?? 12
}

/////////////////////////////
// MODELO
/////////////////////////////

player.mesh = new THREE.Group()

/////////////////////////////
// CUERPO
/////////////////////////////

const body = new THREE.Mesh(
new THREE.BoxGeometry(1,1.5,0.6),
new THREE.MeshStandardMaterial({color:0x3366ff})
)

body.position.y = 1.5
player.mesh.add(body)
player.bodyMaterial = body.material

/////////////////////////////
// CABEZA
/////////////////////////////

const head = new THREE.Mesh(
new THREE.SphereGeometry(0.4),
new THREE.MeshStandardMaterial({color:0xffcc99})
)

head.position.y = 2.5
player.mesh.add(head)

/////////////////////////////
// BRAZOS
/////////////////////////////

player.leftArm = new THREE.Mesh(
new THREE.BoxGeometry(0.3,1,0.3),
new THREE.MeshStandardMaterial({color:0x3366ff})
)

player.leftArm.position.set(-0.8,1.5,0)
player.mesh.add(player.leftArm)
player.leftArmMaterial = player.leftArm.material

player.rightArm = new THREE.Mesh(
new THREE.BoxGeometry(0.3,1,0.3),
new THREE.MeshStandardMaterial({color:0x3366ff})
)

player.rightArm.position.set(0.8,1.5,0)
player.mesh.add(player.rightArm)
player.rightArmMaterial = player.rightArm.material

/////////////////////////////
// PIERNAS
/////////////////////////////

player.leftLeg = new THREE.Mesh(
new THREE.BoxGeometry(0.4,1,0.4),
new THREE.MeshStandardMaterial({color:0x2222aa})
)

player.leftLeg.position.set(-0.3,0.5,0)
player.mesh.add(player.leftLeg)

player.rightLeg = new THREE.Mesh(
new THREE.BoxGeometry(0.4,1,0.4),
new THREE.MeshStandardMaterial({color:0x2222aa})
)

player.rightLeg.position.set(0.3,0.5,0)
player.mesh.add(player.rightLeg)

/////////////////////////////

scene.add(player.mesh)

const spawnHeight = getTerrainHeight(player.spawnPoint.x,player.spawnPoint.z)
player.mesh.position.set(player.spawnPoint.x,spawnHeight,player.spawnPoint.z)

/////////////////////////////
// UPDATE
/////////////////////////////

player.update = function(delta){

const previousMaxHealth = player.maxHealth
const previousMaxNen = player.maxNen

player.level = stats.level
player.xp = stats.xp
player.xpToNext = stats.xpToNext
player.maxHealth = stats.maxHealth
player.maxNen = stats.maxAura
player.levelUpMessage = stats.levelUpMessage
player.levelUpTimer = stats.levelUpTimer
player.abilities = stats.abilities
player.pendingAbilitySelection = stats.pendingAbilitySelection
player.displayName = stats.displayName || player.displayName
player.nenType = stats.nenType || player.nenType
player.waterDivinationResult = stats.waterDivinationResult || player.waterDivinationResult

if(player.maxHealthPenalty){
player.maxHealth = Math.max(40,player.maxHealth - player.maxHealthPenalty)
}

if(player.maxHealth > previousMaxHealth){
player.health = player.maxHealth
}

if(player.maxNen > previousMaxNen){
player.nen = player.maxNen
}

if(player.health > player.maxHealth){
player.health = player.maxHealth
}

if(player.nen > player.maxNen){
player.nen = player.maxNen
}

if(player.hurtCooldown > 0){
player.hurtCooldown -= delta
}

if(player.onGround){
player.idleTime += delta
}

if(window.playerAttacking){
player.attackAnimTime = Math.min(player.attackAnimTime + delta * 18,1.2)
}else{
player.attackAnimTime *= 0.55
}

if(player.specialAbilityTimer > 0){
player.specialAbilityTimer -= delta
}

if(player.hurtCooldown > 0){
player.bodyMaterial.color.set(0xff6655)
player.leftArmMaterial.color.set(0xff6655)
player.rightArmMaterial.color.set(0xff6655)
}else if(player.isRen){
player.bodyMaterial.color.set(0xffc145)
player.leftArmMaterial.color.set(0xffc145)
player.rightArmMaterial.color.set(0xffc145)
}else if(player.isTen){
player.bodyMaterial.color.set(0x57b8ff)
player.leftArmMaterial.color.set(0x57b8ff)
player.rightArmMaterial.color.set(0x57b8ff)
}else if(player.isZetsu){
player.bodyMaterial.color.set(0x8d7cff)
player.leftArmMaterial.color.set(0x8d7cff)
player.rightArmMaterial.color.set(0x8d7cff)
}else{
player.bodyMaterial.color.set(0x3366ff)
player.leftArmMaterial.color.set(0x3366ff)
player.rightArmMaterial.color.set(0x3366ff)
}

/////////////////////////////
// DETECTAR MOVIMIENTO
/////////////////////////////

const speed =
Math.abs(player.mesh.position.x - (player.lastX || 0)) +
Math.abs(player.mesh.position.z - (player.lastZ || 0))

player.isMoving = speed > 0.001

player.lastX = player.mesh.position.x
player.lastZ = player.mesh.position.z

/////////////////////////////
// ANIMACION CAMINAR
/////////////////////////////

if(player.onGround && player.isMoving){

player.walkTime += delta * (player.isAuraSprinting ? 13 : 8)

const swing =
Math.sin(player.walkTime) *
(player.isAuraSprinting ? 0.9 : 0.6)

player.leftLeg.rotation.x = swing
player.rightLeg.rotation.x = -swing

player.leftArm.rotation.x = -swing * 0.85
player.rightArm.rotation.x = swing * 0.85
player.mesh.rotation.z *= 0.75

}else if(player.onGround){

// volver a posición normal

player.leftLeg.rotation.x *= 0.8
player.rightLeg.rotation.x *= 0.8

player.leftArm.rotation.x *= 0.8
player.rightArm.rotation.x *= 0.8
player.mesh.rotation.z *= 0.8

const idleBreath = Math.sin(player.idleTime * 2.2) * 0.05
player.leftArm.rotation.z = -0.06 + idleBreath
player.rightArm.rotation.z = 0.06 - idleBreath
player.mesh.rotation.z = idleBreath * 0.04

}

if(!player.onGround){
const airLift = Math.max(-0.8,Math.min(0.8,player.velocityY * 2.2))
player.leftLeg.rotation.x = -0.35 - airLift * 0.25
player.rightLeg.rotation.x = 0.45 + airLift * 0.2
player.leftArm.rotation.x = 0.3 + airLift * 0.15
player.rightArm.rotation.x = -0.55 - airLift * 0.2
player.mesh.rotation.x = -0.08 + airLift * 0.08
player.mesh.rotation.z *= 0.9
}

if(player.landingTimer > 0){
player.landingTimer -= delta
const squash = Math.sin((player.landingTimer / 0.18) * Math.PI)
player.leftLeg.rotation.x += 0.28 * squash
player.rightLeg.rotation.x += 0.28 * squash
player.leftArm.rotation.x -= 0.16 * squash
player.rightArm.rotation.x -= 0.16 * squash
player.mesh.rotation.x -= 0.1 * squash
}

if(player.specialAbilityTimer > 0){
const specialT = Math.sin((player.specialAbilityTimer / 0.48) * Math.PI)

if(player.specialAbilityType === "golpe"){
player.rightArm.rotation.x = -2.2 * specialT
player.leftArm.rotation.x = 0.5 * specialT
player.mesh.rotation.x = 0.12 * specialT
}

if(player.specialAbilityType === "patada"){
player.rightLeg.rotation.x = -2.2 * specialT
player.leftLeg.rotation.x = 0.5 * specialT
player.leftArm.rotation.x = 0.6 * specialT
player.mesh.rotation.x = 0.08 * specialT
}

if(player.specialAbilityType === "giro"){
player.leftArm.rotation.z = -1.2 * specialT
player.rightArm.rotation.z = 1.2 * specialT
player.mesh.rotation.y += 0.35
}

if(player.specialAbilityType === "velocidad"){
player.leftArm.rotation.x = 1.2 * specialT
player.rightArm.rotation.x = 1.2 * specialT
player.mesh.rotation.x = -0.18 * specialT
}

if(player.specialAbilityType === "fuerza"){
player.leftArm.rotation.x = -1.4 * specialT
player.rightArm.rotation.x = -1.4 * specialT
player.leftArm.rotation.z = 0.55 * specialT
player.rightArm.rotation.z = -0.55 * specialT
}

if(player.specialAbilityType === "resistencia_nen"){
player.leftArm.rotation.x = -0.5 * specialT
player.rightArm.rotation.x = -0.5 * specialT
player.leftArm.rotation.z = 0.8 * specialT
player.rightArm.rotation.z = -0.8 * specialT
player.mesh.rotation.z = Math.sin(player.idleTime * 10) * 0.05
}

if(player.specialAbilityType === "onda"){
player.leftArm.rotation.x = -1 * specialT
player.rightArm.rotation.x = -1 * specialT
player.leftArm.rotation.z = 0.35 * specialT
player.rightArm.rotation.z = -0.35 * specialT
player.mesh.rotation.x = -0.08 * specialT
}

if(player.specialAbilityType === "guardia"){
player.leftArm.rotation.x = -0.8 * specialT
player.rightArm.rotation.x = -0.8 * specialT
player.leftArm.rotation.z = 0.25 * specialT
player.rightArm.rotation.z = -0.25 * specialT
player.leftLeg.rotation.x = 0.18 * specialT
player.rightLeg.rotation.x = 0.18 * specialT
}

if(player.specialAbilityType === "impulso"){
player.leftArm.rotation.x = 1.4 * specialT
player.rightArm.rotation.x = 1.4 * specialT
player.leftLeg.rotation.x = -0.7 * specialT
player.rightLeg.rotation.x = 0.7 * specialT
player.mesh.rotation.x = -0.14 * specialT
}

if(player.specialAbilityType === "rafaga"){
player.leftArm.rotation.x = -1.2 * specialT
player.rightArm.rotation.x = -1.2 * specialT
player.leftArm.rotation.z = 0.95 * specialT
player.rightArm.rotation.z = -0.95 * specialT
player.mesh.rotation.z = Math.sin(player.idleTime * 14) * 0.08
}
}

if(player.attackAnimTime > 0.01){
const punch = Math.sin(player.attackAnimTime * Math.PI) 
player.mesh.rotation.x = 0.08 * punch

if(player.attackCombo === 1){
player.rightArm.rotation.x = -1.9 * punch
player.rightArm.rotation.z = -0.35 * punch
player.leftArm.rotation.x *= 0.7
}

if(player.attackCombo === 2){
player.leftArm.rotation.x = -1.75 * punch
player.leftArm.rotation.z = 0.35 * punch
player.rightArm.rotation.x *= 0.75
}

if(player.attackCombo === 3){
player.rightArm.rotation.x = -2.1 * punch
player.rightArm.rotation.z = -0.5 * punch
player.leftArm.rotation.x = 0.9 * punch
player.mesh.rotation.y += 0.12 * punch
}
}else{
player.leftArm.rotation.z *= 0.7
player.rightArm.rotation.z *= 0.7
player.mesh.rotation.x *= 0.7
player.mesh.rotation.y *= 0.92
}

/////////////////////////////
// GRAVEDAD
/////////////////////////////

player.velocityY -= 0.028
player.mesh.position.y += player.velocityY

/////////////////////////////
// TERRENO
/////////////////////////////

const groundHeight =
getTerrainHeight(
player.mesh.position.x,
player.mesh.position.z
)

if(player.mesh.position.y <= groundHeight){

if(!player.wasOnGround && player.velocityY < -0.12){
player.landingTimer = 0.18
}

player.mesh.position.y = groundHeight
player.velocityY = 0
player.onGround = true

}else{

player.onGround = false

}

player.wasOnGround = player.onGround

}

player.isDead = player.health <= 0

return player

}
