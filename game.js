import * as THREE from "./three.js"

import { createPlayer } from "./player.js"
import { createEnemies, enemies, updateEnemySpawns } from "./enemiesManager.js"

import { updateControls } from "./controls.js"
import { updateCombat } from "./combat.js"
import { updateNen } from "./nen.js"
import { createUI } from "./ui.js"
import { createDashEffect, updateDashEffects } from "./dashEffect.js"
import { createTerrain, getBiomeAt, updateTerrain } from "./terrain.js"
import { initMultiplayer } from "./multiplayer.js"
import { buildProfilePayload, hydratePlayerProfile, updateLevelUpTimer } from "./playerStats.js"
import { requestAbilityUse, updateAbilities } from "./abilities.js"
import { fetchCurrentProfile, saveProfile, saveProfileNow } from "./session.js"

import { createWorld,checkCollisions, updateWorld } from "./world.js"

async function loadProfileOrRedirect(){
try{
return await fetchCurrentProfile()
}catch{
window.location.href = "/login.html"
throw new Error("Sesion requerida.")
}
}

function createSignTexture(text){
const canvas = document.createElement("canvas")
canvas.width = 1024
canvas.height = 256
const context = canvas.getContext("2d")

context.fillStyle = "#2e2213"
context.fillRect(0,0,canvas.width,canvas.height)
context.strokeStyle = "#d9b36c"
context.lineWidth = 16
context.strokeRect(12,12,canvas.width - 24,canvas.height - 24)
context.fillStyle = "#fff2c3"
context.font = "bold 76px Arial"
context.textAlign = "center"
context.textBaseline = "middle"
context.shadowColor = "rgba(255,220,140,0.65)"
context.shadowBlur = 18
context.fillText(text,canvas.width / 2,canvas.height / 2)

const texture = new THREE.CanvasTexture(canvas)
texture.needsUpdate = true
return texture
}

function createSpawnCastle(scene,player){
const castle = new THREE.Group()
const baseY = player.mesh.position.y
const centerX = player.spawnPoint.x
const centerZ = player.spawnPoint.z

const stoneMaterial = new THREE.MeshStandardMaterial({color:0x8d949e})
const darkStoneMaterial = new THREE.MeshStandardMaterial({color:0x5c6470})
const floorMaterial = new THREE.MeshStandardMaterial({color:0x7b7f88})
const roofMaterial = new THREE.MeshStandardMaterial({color:0x3d4552})
const woodMaterial = new THREE.MeshStandardMaterial({color:0x5a3d28})
const pillarMaterial = new THREE.MeshStandardMaterial({color:0xcfc7b0})
const frameMaterial = new THREE.MeshStandardMaterial({color:0x6b4a2e})

const courtyard = new THREE.Mesh(
new THREE.BoxGeometry(22,0.8,22),
floorMaterial
)
courtyard.position.set(centerX,baseY - 0.4,centerZ)
castle.add(courtyard)

const wallHeight = 7.5
const wallThickness = 1.4
const halfSpan = 11
const gateWidth = 6.5

const backWall = new THREE.Mesh(
new THREE.BoxGeometry(22,wallHeight,wallThickness),
stoneMaterial
)
backWall.position.set(centerX,baseY + wallHeight / 2,centerZ - halfSpan)
castle.add(backWall)

const leftWall = new THREE.Mesh(
new THREE.BoxGeometry(wallThickness,wallHeight,22),
stoneMaterial
)
leftWall.position.set(centerX - halfSpan,baseY + wallHeight / 2,centerZ)
castle.add(leftWall)

const rightWall = leftWall.clone()
rightWall.position.x = centerX + halfSpan
castle.add(rightWall)

const frontLeftWall = new THREE.Mesh(
new THREE.BoxGeometry((22 - gateWidth) / 2,wallHeight,wallThickness),
stoneMaterial
)
frontLeftWall.position.set(centerX - (gateWidth / 2 + (22 - gateWidth) / 4),baseY + wallHeight / 2,centerZ + halfSpan)
castle.add(frontLeftWall)

const frontRightWall = frontLeftWall.clone()
frontRightWall.position.x = centerX + (gateWidth / 2 + (22 - gateWidth) / 4)
castle.add(frontRightWall)

const gateTop = new THREE.Mesh(
new THREE.BoxGeometry(gateWidth,2.6,wallThickness),
darkStoneMaterial
)
gateTop.position.set(centerX,baseY + wallHeight - 0.9,centerZ + halfSpan)
castle.add(gateTop)

const gateDoor = new THREE.Mesh(
new THREE.BoxGeometry(gateWidth - 0.8,4.6,0.5),
woodMaterial
)
gateDoor.position.set(centerX,baseY + 2.3,centerZ + halfSpan - 0.22)
castle.add(gateDoor)

const towerOffsets = [
[-halfSpan, -halfSpan],
[halfSpan, -halfSpan],
[-halfSpan, halfSpan],
[halfSpan, halfSpan]
]

towerOffsets.forEach(([offsetX,offsetZ])=>{
const tower = new THREE.Mesh(
new THREE.CylinderGeometry(2.2,2.6,10,8),
stoneMaterial
)
tower.position.set(centerX + offsetX,baseY + 5,centerZ + offsetZ)
castle.add(tower)

const roof = new THREE.Mesh(
new THREE.ConeGeometry(3.1,3.6,8),
roofMaterial
)
roof.position.set(centerX + offsetX,baseY + 11.8,centerZ + offsetZ)
castle.add(roof)
})

const banner = new THREE.Mesh(
new THREE.PlaneGeometry(8.8,2.1),
new THREE.MeshBasicMaterial({
map:createSignTexture("Bienvenido cazador"),
transparent:true
})
)
banner.position.set(centerX,baseY + 7.2,centerZ + halfSpan - 0.62)
banner.rotation.y = Math.PI
castle.add(banner)

const innerPath = new THREE.Mesh(
new THREE.BoxGeometry(4.2,0.12,12),
new THREE.MeshStandardMaterial({color:0xb9aa8a})
)
innerPath.position.set(centerX,baseY + 0.05,centerZ + 3.2)
castle.add(innerPath)

const pillarOffsets = [-4.8,-1.6,1.6,4.8]
pillarOffsets.forEach(offsetX=>{
const pillar = new THREE.Mesh(
new THREE.CylinderGeometry(0.45,0.55,5.8,12),
pillarMaterial
)
pillar.position.set(centerX + offsetX,baseY + 2.9,centerZ - 3.8)
castle.add(pillar)
})

const balconyBeam = new THREE.Mesh(
new THREE.BoxGeometry(11,0.5,1),
darkStoneMaterial
)
balconyBeam.position.set(centerX,baseY + 5.9,centerZ - 3.8)
castle.add(balconyBeam)

const hallBack = new THREE.Mesh(
new THREE.BoxGeometry(10,6.5,1),
darkStoneMaterial
)
hallBack.position.set(centerX,baseY + 3.25,centerZ - 5.8)
castle.add(hallBack)

const portraitTextureA = createSignTexture("Gon")
const portraitTextureB = createSignTexture("Killua")

const portraitA = new THREE.Mesh(
new THREE.PlaneGeometry(2.2,3),
new THREE.MeshBasicMaterial({map:portraitTextureA})
)
portraitA.position.set(centerX - 3.6,baseY + 3.2,centerZ - 5.25)
castle.add(portraitA)

const portraitAFrame = new THREE.Mesh(
new THREE.BoxGeometry(2.55,3.35,0.16),
frameMaterial
)
portraitAFrame.position.set(centerX - 3.6,baseY + 3.2,centerZ - 5.38)
castle.add(portraitAFrame)

const portraitB = new THREE.Mesh(
new THREE.PlaneGeometry(2.2,3),
new THREE.MeshBasicMaterial({map:portraitTextureB})
)
portraitB.position.set(centerX + 3.6,baseY + 3.2,centerZ - 5.25)
castle.add(portraitB)

const portraitBFrame = new THREE.Mesh(
new THREE.BoxGeometry(2.55,3.35,0.16),
frameMaterial
)
portraitBFrame.position.set(centerX + 3.6,baseY + 3.2,centerZ - 5.38)
castle.add(portraitBFrame)

scene.add(castle)
}

function resolveEnemyCollisions(player,enemiesList){

enemiesList.forEach(enemy=>{

if(enemy.dead) return

const dx = player.mesh.position.x - enemy.mesh.position.x
const dz = player.mesh.position.z - enemy.mesh.position.z
const dist = Math.sqrt(dx*dx + dz*dz)
const minDist = player.radius + enemy.radius

if(dist >= minDist || dist <= 0.0001) return

const push = (minDist - dist) / 2
const nx = dx / dist
const nz = dz / dist

player.mesh.position.x += nx * push
player.mesh.position.z += nz * push

enemy.mesh.position.x -= nx * push
enemy.mesh.position.z -= nz * push

})

}

async function bootstrap(){
const profile = await loadProfileOrRedirect()
hydratePlayerProfile(profile)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87ceeb)

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth/window.innerHeight,
0.1,
1000
)

const renderer = new THREE.WebGLRenderer({antialias:true})
renderer.setSize(window.innerWidth,window.innerHeight)
document.body.appendChild(renderer.domElement)
window.gameCanvas = renderer.domElement

const light = new THREE.DirectionalLight(0xffffff,1)
light.position.set(10,20,10)
scene.add(light)
scene.add(new THREE.AmbientLight(0xffffff,0.5))

createTerrain(scene)
createWorld(scene)

const player = createPlayer(scene)
window.gamePlayer = player
const ui = createUI(player)

createSpawnCastle(scene,player)
createEnemies(scene,player)
const multiplayer = initMultiplayer(scene,player)

const url = new URL(window.location.href)
const roomId = url.searchParams.get("room") || profile.lastRoom || "hxh"
const clock = new THREE.Clock()
let saveTimer = 0
let lastSavedPosition = {
x: player.mesh.position.x,
y: player.mesh.position.y,
z: player.mesh.position.z
}

function persistProfile(){
return saveProfile(buildProfilePayload(player,roomId)).catch(()=>{})
}

window.addEventListener("beforeunload",()=>{
saveProfileNow(buildProfilePayload(player,roomId))
})

window.addEventListener("pagehide",()=>{
saveProfileNow(buildProfilePayload(player,roomId))
})

document.addEventListener("visibilitychange",()=>{
if(document.visibilityState === "hidden"){
saveProfileNow(buildProfilePayload(player,roomId))
}
})

function animate(){

requestAnimationFrame(animate)

const delta = clock.getDelta()

updateAbilities(player,enemies,delta)
updateControls(player,camera,delta)

updateTerrain(scene,{
x: player.mesh.position.x,
z: player.mesh.position.z
})

updateWorld(scene,{
x: player.mesh.position.x,
z: player.mesh.position.z
})

player.currentBiome = getBiomeAt(
player.mesh.position.x,
player.mesh.position.z
)

updateEnemySpawns(scene,player)

checkCollisions(player)
resolveEnemyCollisions(player,enemies)

updateNen(player)
updateLevelUpTimer(delta)

if(player.pendingAbilitySlot){
requestAbilityUse(player,player.pendingAbilitySlot)
player.pendingAbilitySlot = 0
}

player.update(delta)
enemies.forEach(enemy=>{
enemy.update(player,enemies,delta)
})
resolveEnemyCollisions(player,enemies)

player.trailCooldown -= delta

if(player.isAuraSprinting && player.isMoving && player.trailCooldown <= 0){
createDashEffect(scene,player)
player.trailCooldown = 0.04
}

updateCombat(player,enemies,delta)
updateDashEffects()
multiplayer.update(delta)
ui.update()

saveTimer -= delta
if(saveTimer <= 0){
const dx = player.mesh.position.x - lastSavedPosition.x
const dy = player.mesh.position.y - lastSavedPosition.y
const dz = player.mesh.position.z - lastSavedPosition.z
const movedEnough = Math.sqrt(dx*dx + dy*dy + dz*dz) > 1.25

saveTimer = 3

if(movedEnough){
lastSavedPosition = {
x: player.mesh.position.x,
y: player.mesh.position.y,
z: player.mesh.position.z
}
persistProfile()
}
}

renderer.render(scene,camera)

}

animate()

window.addEventListener("resize",()=>{

camera.aspect = window.innerWidth/window.innerHeight
camera.updateProjectionMatrix()

renderer.setSize(window.innerWidth,window.innerHeight)

})
}

bootstrap().catch(error=>{
console.error(error)
})
