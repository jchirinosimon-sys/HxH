import * as THREE from "./three.js"

export function createRemotePlayer(scene,name="Hunter"){

const remote = {}

remote.name = name
remote.group = new THREE.Group()
remote.targetX = 0
remote.targetY = 0
remote.targetZ = 0
remote.targetRotationY = 0
remote.walkTime = 0

const bodyMaterial = new THREE.MeshStandardMaterial({color:0x19c37d})
const legMaterial = new THREE.MeshStandardMaterial({color:0x14532d})
const skinMaterial = new THREE.MeshStandardMaterial({color:0xf0c19c})

const body = new THREE.Mesh(
new THREE.BoxGeometry(1,1.5,0.6),
bodyMaterial
)
body.position.y = 1.5
remote.group.add(body)

const head = new THREE.Mesh(
new THREE.SphereGeometry(0.4),
skinMaterial
)
head.position.y = 2.5
remote.group.add(head)

remote.leftArm = new THREE.Mesh(
new THREE.BoxGeometry(0.3,1,0.3),
bodyMaterial
)
remote.leftArm.position.set(-0.8,1.5,0)
remote.group.add(remote.leftArm)

remote.rightArm = new THREE.Mesh(
new THREE.BoxGeometry(0.3,1,0.3),
bodyMaterial
)
remote.rightArm.position.set(0.8,1.5,0)
remote.group.add(remote.rightArm)

remote.leftLeg = new THREE.Mesh(
new THREE.BoxGeometry(0.4,1,0.4),
legMaterial
)
remote.leftLeg.position.set(-0.3,0.5,0)
remote.group.add(remote.leftLeg)

remote.rightLeg = new THREE.Mesh(
new THREE.BoxGeometry(0.4,1,0.4),
legMaterial
)
remote.rightLeg.position.set(0.3,0.5,0)
remote.group.add(remote.rightLeg)

scene.add(remote.group)

remote.setState = function(state){
remote.targetX = state.x
remote.targetY = state.y
remote.targetZ = state.z
remote.targetRotationY = state.rotationY
}

remote.update = function(delta){

const previousX = remote.group.position.x
const previousZ = remote.group.position.z

remote.group.position.x += (remote.targetX - remote.group.position.x) * 0.22
remote.group.position.y += (remote.targetY - remote.group.position.y) * 0.22
remote.group.position.z += (remote.targetZ - remote.group.position.z) * 0.22
remote.group.rotation.y += (remote.targetRotationY - remote.group.rotation.y) * 0.22

const moveAmount =
Math.abs(remote.group.position.x - previousX) +
Math.abs(remote.group.position.z - previousZ)

if(moveAmount > 0.001){
remote.walkTime += delta * 8
const swing = Math.sin(remote.walkTime) * 0.6
remote.leftLeg.rotation.x = swing
remote.rightLeg.rotation.x = -swing
remote.leftArm.rotation.x = -swing * 0.8
remote.rightArm.rotation.x = swing * 0.8
}else{
remote.leftLeg.rotation.x *= 0.8
remote.rightLeg.rotation.x *= 0.8
remote.leftArm.rotation.x *= 0.8
remote.rightArm.rotation.x *= 0.8
}

}

remote.dispose = function(){
scene.remove(remote.group)
}

return remote

}
