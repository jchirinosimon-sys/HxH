import * as THREE from "./three.js"
import { enemies } from "./enemy.js"

export function checkAttackHit(player){

const attackRange = 2

const forward = new THREE.Vector3(0,0,1)
forward.applyQuaternion(player.mesh.quaternion)

const attackPosition = player.mesh.position.clone()
attackPosition.add(forward.multiplyScalar(attackRange))

enemies.forEach(enemy=>{

const distance = attackPosition.distanceTo(
enemy.mesh.position
)

if(distance < enemy.radius + 1){

enemy.health -= 10

console.log("Golpeado", enemy.health)

if(enemy.health <= 0){

enemy.mesh.visible = false

}

}

})

}