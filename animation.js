let walkTime = 0
let attackTime = 0

export function updatePlayerAnimation(player, speed, isMoving, isSprinting){

/////////////////////////////
// COMBO 1
/////////////////////////////

if(player.isAttacking && player.combo === 1){

attackTime += 0.15

player.rightArm.rotation.x = -Math.sin(attackTime) * 1.5
player.rightArm.rotation.z = -0.2

return
}

/////////////////////////////
// COMBO 2
/////////////////////////////

if(player.isAttacking && player.combo === 2){

attackTime += 0.18

player.leftArm.rotation.x = -Math.sin(attackTime) * 1.6
player.leftArm.rotation.z = 0.3

return
}

/////////////////////////////
// COMBO 3
/////////////////////////////

if(player.isAttacking && player.combo === 3){

attackTime += 0.12

player.rightArm.rotation.x = -Math.sin(attackTime) * 2.2
player.mesh.rotation.y += 0.05

return
}

/////////////////////////////
// CAMINAR
/////////////////////////////

if(isMoving){

walkTime += isSprinting ? 0.18 : 0.08

player.leftLeg.rotation.x = Math.sin(walkTime) * 0.5
player.rightLeg.rotation.x = -Math.sin(walkTime) * 0.5

player.leftArm.rotation.x = -Math.sin(walkTime) * 0.3
player.rightArm.rotation.x = Math.sin(walkTime) * 0.3

}else{

player.leftLeg.rotation.x *= 0.8
player.rightLeg.rotation.x *= 0.8

player.leftArm.rotation.x *= 0.8
player.rightArm.rotation.x *= 0.8

}

}