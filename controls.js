import { attack } from "./combat.js"
import { openAbilityBuilder } from "./playerStats.js"

const keys = {}
const pressed = {}

let cameraAngle = 0
let cameraPitch = -0.18
let cameraDistance = 8
let cameraHeight = 6

let dashCooldown = 0

/////////////////////////////

function isAbilityBuilderOpen(){
const player = window.gamePlayer
return !!player?.pendingAbilitySelection && player.pendingAbilitySelection.stage !== "menu"
}

function setBuilderMouseMode(enabled){
const canvas = window.gameCanvas || document.querySelector("canvas")
if(canvas){
canvas.style.pointerEvents = enabled ? "none" : "auto"
}

document.body.style.cursor = enabled ? "default" : "none"
}

document.addEventListener("keydown",e=>{
keys[e.key.toLowerCase()] = true
})

document.addEventListener("keyup",e=>{
const key = e.key.toLowerCase()
keys[key] = false
pressed[key] = false
})

/////////////////////////////
// ATAQUE
/////////////////////////////

document.addEventListener("mousedown",e=>{
if(isAbilityBuilderOpen()) return
if(e.button === 0) attack(window.gamePlayer)
})

/////////////////////////////
// MOUSE CAMARA
/////////////////////////////

document.addEventListener("mousemove",(e)=>{

if(document.pointerLockElement){
cameraAngle -= e.movementX * 0.003
cameraPitch -= e.movementY * 0.0025
cameraPitch = Math.max(-0.95,Math.min(0.7,cameraPitch))
}

})

document.addEventListener("click",()=>{
if(isAbilityBuilderOpen()) return
document.body.requestPointerLock()
})

/////////////////////////////

function toggleNenState(player,key){

if(!keys[key] || pressed[key]) return

pressed[key] = true

if(key === "t"){
player.isTen = !player.isTen

if(player.isTen){
player.isRen = false
player.isZetsu = false
}
}

if(key === "r"){
const canUseRen = player.nen > 5
player.isRen = canUseRen ? !player.isRen : false

if(player.isRen){
player.isTen = false
player.isZetsu = false
}
}

if(key === "z"){
player.isZetsu = !player.isZetsu

if(player.isZetsu){
player.isTen = false
player.isRen = false
}
}

}

/////////////////////////////

export function updateControls(player,camera,delta){

toggleNenState(player,"t")
toggleNenState(player,"r")
toggleNenState(player,"z")

if(keys["n"] && !pressed["n"]){
pressed["n"] = true
player.showNenTest = !player.showNenTest
}

if(keys["p"] && !pressed["p"] && player.pendingAbilitySelection?.stage === "menu"){
pressed["p"] = true
openAbilityBuilder()
}

const abilityBuilderOpen =
!!player.pendingAbilitySelection &&
player.pendingAbilitySelection.stage !== "menu"

if(abilityBuilderOpen && document.pointerLockElement){
document.exitPointerLock()
}

setBuilderMouseMode(abilityBuilderOpen)

if(player.isDead){
camera.position.x =
player.mesh.position.x -
Math.sin(cameraAngle) * cameraDistance

camera.position.z =
player.mesh.position.z -
Math.cos(cameraAngle) * cameraDistance

camera.position.y =
player.mesh.position.y + cameraHeight

camera.lookAt(player.mesh.position)
return
}

if(abilityBuilderOpen){
player.isMoving = false
player.isAuraSprinting = false

camera.position.x =
player.mesh.position.x -
Math.sin(cameraAngle) * Math.cos(cameraPitch) * cameraDistance

camera.position.z =
player.mesh.position.z -
Math.cos(cameraAngle) * Math.cos(cameraPitch) * cameraDistance

camera.position.y =
player.mesh.position.y +
cameraHeight +
Math.sin(cameraPitch) * cameraDistance

camera.lookAt(
player.mesh.position.x,
player.mesh.position.y + 1.8 + cameraPitch * 2.5,
player.mesh.position.z
)

return
}

let speed = 0.15
player.isAuraSprinting = false

// correr
if(keys["shift"]) speed = 0.3
if(keys["q"] && !player.disableAuraSprint && !player.qSprintLocked && player.nen > 0.15){
speed = 0.42
player.isAuraSprinting = true
player.nen -= 0.14 * (player.nenCostMultiplier || 1) * (player.nenEfficiencyMultiplier || 1)
}else if(keys["q"]){
player.isAuraSprinting = false
}

speed *= player.speedPenaltyMultiplier || 1
speed *= player.speedAbilityMultiplier || 1

// rotar flechas
if(keys["arrowleft"]) cameraAngle += 0.03
if(keys["arrowright"]) cameraAngle -= 0.03

let moveX = 0
let moveZ = 0

if(keys["w"]) moveZ += 1
if(keys["s"]) moveZ -= 1
if(keys["a"]) moveX += 1
if(keys["d"]) moveX -= 1

// dirección cámara
const dirX = Math.sin(cameraAngle)
const dirZ = Math.cos(cameraAngle)
const rightX = Math.cos(cameraAngle)
const rightZ = -Math.sin(cameraAngle)

player.lookAngle = cameraAngle
player.lookDirection = {x:dirX,z:dirZ}
player.lookPitch = cameraPitch

// movimiento normal
const moveLength = Math.hypot(moveX,moveZ) || 1
const normX = moveX / moveLength
const normZ = moveZ / moveLength

const velocityX =
(dirX * normZ + rightX * normX) * speed

const velocityZ =
(dirZ * normZ + rightZ * normX) * speed

player.mesh.position.x += velocityX
player.mesh.position.z += velocityZ

// DASH

dashCooldown -= delta

if(keys["f"] && dashCooldown <= 0 && (moveX !== 0 || moveZ !== 0)){

player.mesh.position.x += velocityX * 10
player.mesh.position.z += velocityZ * 10

dashCooldown = 1

}

// SALTO

if(keys[" "] && player.onGround){

player.velocityY = 0.42
player.onGround = false

}

// rotar jugador
if(moveX !== 0 || moveZ !== 0){
player.mesh.rotation.y = Math.atan2(velocityX,velocityZ)
}

if(keys["1"] && !pressed["1"]){
pressed["1"] = true
player.pendingAbilitySlot = 1
}

if(keys["2"] && !pressed["2"]){
pressed["2"] = true
player.pendingAbilitySlot = 2
}

if(keys["3"] && !pressed["3"]){
pressed["3"] = true
player.pendingAbilitySlot = 3
}

// CAMARA

camera.position.x =
player.mesh.position.x -
Math.sin(cameraAngle) * Math.cos(cameraPitch) * cameraDistance

camera.position.z =
player.mesh.position.z -
Math.cos(cameraAngle) * Math.cos(cameraPitch) * cameraDistance

camera.position.y =
player.mesh.position.y +
cameraHeight +
Math.sin(cameraPitch) * cameraDistance

camera.lookAt(
player.mesh.position.x,
player.mesh.position.y + 1.8 + cameraPitch * 2.5,
player.mesh.position.z
)

}
