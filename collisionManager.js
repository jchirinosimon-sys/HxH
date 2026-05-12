import * as THREE from "./three.js"

const colliders = []

export function addCollider(object){

colliders.push(object)

}

export function checkCollision(player){

for(let collider of colliders){

const distance = player.mesh.position.distanceTo(
collider.mesh.position
)

if(distance < collider.radius + player.radius){

return true

}

}

return false

}

export function updateColliders(){

// Por ahora no necesitamos actualizar nada
// pero dejamos la función para evitar errores

}