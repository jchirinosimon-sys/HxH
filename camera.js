import * as THREE from "./three.js"

const cameraOffset = new THREE.Vector3(0,6,10)
const cameraTarget = new THREE.Vector3()

let rotationY = 0
let rotationX = 0

let dashShake = 0

const keys = {}

/////////////////////////////
// CONTROLES TECLADO
/////////////////////////////

document.addEventListener("keydown", e=>{
keys[e.code] = true
})

document.addEventListener("keyup", e=>{
keys[e.code] = false
})

/////////////////////////////
// MOUSE
/////////////////////////////

document.addEventListener("mousemove", e=>{

if(document.pointerLockElement){

rotationY -= e.movementX * 0.002
rotationX -= e.movementY * 0.002

rotationX = Math.max(-0.5, Math.min(0.8, rotationX))

}

})

/////////////////////////////
// CLICK ACTIVAR
/////////////////////////////

document.addEventListener("click", ()=>{

document.body.requestPointerLock()

})

export function updateCamera(camera, player){

/////////////////////////////
// FLECHAS TAMBIEN FUNCIONAN
/////////////////////////////

if(keys["ArrowLeft"]){
rotationY += 0.03
}

if(keys["ArrowRight"]){
rotationY -= 0.03
}

/////////////////////////////
// OFFSET
/////////////////////////////

const offset = cameraOffset.clone()

if(player.dashTime > 0){
offset.z = 9
dashShake = 0.02
}else{
offset.z = 8
}

/////////////////////////////
// ROTACION HORIZONTAL
/////////////////////////////

offset.applyAxisAngle(
new THREE.Vector3(0,1,0),
rotationY
)

/////////////////////////////
// ROTACION VERTICAL
/////////////////////////////

offset.y += Math.sin(rotationX) * 3
offset.z += Math.cos(rotationX) * 2

/////////////////////////////
// POSICION
/////////////////////////////

cameraTarget.copy(player.mesh.position)
cameraTarget.add(offset)

camera.position.lerp(cameraTarget,0.08)

/////////////////////////////
// MIRAR JUGADOR
/////////////////////////////

const lookTarget = player.mesh.position.clone()
lookTarget.y += 2

camera.lookAt(lookTarget)

/////////////////////////////
// SHAKE
/////////////////////////////

if(dashShake > 0){

camera.position.x += (Math.random()-0.5)*dashShake
camera.position.y += (Math.random()-0.5)*dashShake

dashShake *= 0.9

}

}

export function getCameraRotation(){

return rotationY

}