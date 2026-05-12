import * as THREE from "./three.js"
import { getBiomeAt, getTerrainHeight } from "./terrain.js"

export const obstacles = []
const WORLD_CHUNK_SIZE = 120
const WORLD_CHUNK_RADIUS = 2
const propChunks = new Map()

function getChunkKey(chunkX,chunkZ){
return `${chunkX},${chunkZ}`
}

function chunkRandom(seed){
const value = Math.sin(seed * 127.1) * 43758.5453
return value - Math.floor(value)
}

function pickVariant(seed,variants){
return variants[Math.floor(chunkRandom(seed) * variants.length)]
}

function rebuildObstacles(){
obstacles.length = 0
propChunks.forEach(chunk=>{
chunk.obstacles.forEach(obstacle=>{
obstacles.push(obstacle)
})
})
}

function addEntry(entries,solidObstacles,entry,isSolid=true){
entries.push(entry)
if(isSolid){
solidObstacles.push(entry)
}
}

function getBlendAllowance(chunkSeed,offset){
return 0.45 + chunkRandom(chunkSeed + offset) * 0.55
}

function createTree(x,z,options = {}){

const tree = new THREE.Group()
const trunkHeight = options.trunkHeight || 3
const trunkRadius = options.trunkRadius || 0.5
const crownType = options.crownType || "round"
const crownScale = options.crownScale || 1
const trunkColor = options.trunkColor || 0x8B4513
const leafColor = options.leafColor || 0x228B22
const lean = options.lean || 0

const trunk = new THREE.Mesh(
new THREE.CylinderGeometry(trunkRadius * 0.9,trunkRadius,trunkHeight,7),
new THREE.MeshStandardMaterial({color:trunkColor})
)

trunk.position.y = trunkHeight / 2
trunk.rotation.z = lean
tree.add(trunk)

if(crownType === "round"){
const leaves = new THREE.Mesh(
new THREE.SphereGeometry(1.6 * crownScale,10,10),
new THREE.MeshStandardMaterial({color:leafColor})
)

leaves.position.y = trunkHeight + 0.9 * crownScale
tree.add(leaves)
}

if(crownType === "oval"){
const leaves = new THREE.Mesh(
new THREE.SphereGeometry(1.4 * crownScale,10,10),
new THREE.MeshStandardMaterial({color:leafColor})
)

leaves.position.y = trunkHeight + 0.8 * crownScale
leaves.scale.y = 1.35
tree.add(leaves)
}

if(crownType === "pine"){
for(let i=0;i<3;i++){
const leaves = new THREE.Mesh(
new THREE.ConeGeometry((1.5 - i * 0.25) * crownScale,1.8 * crownScale,8),
new THREE.MeshStandardMaterial({color:leafColor})
)

leaves.position.y = trunkHeight + 0.8 + i * 0.85
tree.add(leaves)
}
}

if(crownType === "swamp"){
const leaves = new THREE.Mesh(
new THREE.SphereGeometry(1.7 * crownScale,10,10),
new THREE.MeshStandardMaterial({color:leafColor})
)

leaves.position.y = trunkHeight + 0.65
leaves.scale.set(1.4,0.8,1.2)
tree.add(leaves)

for(let i=0;i<4;i++){
const vine = new THREE.Mesh(
new THREE.CylinderGeometry(0.03,0.03,1 + i * 0.2,5),
new THREE.MeshStandardMaterial({color:0x506b38})
)

vine.position.set(
(i - 1.5) * 0.35,
trunkHeight + 0.2,
((i % 2) - 0.5) * 0.5
)
tree.add(vine)
}
}

const y = getTerrainHeight(x,z)
tree.position.set(x,y,z)
tree.radius = 1.4 + crownScale * 0.8

return tree
}

function createDeadTree(x,z){

const tree = new THREE.Group()

const trunk = new THREE.Mesh(
new THREE.CylinderGeometry(0.35,0.5,4.2,6),
new THREE.MeshStandardMaterial({color:0x4c3526})
)

trunk.position.y = 2.1
tree.add(trunk)

for(let i=0;i<3;i++){
const branch = new THREE.Mesh(
new THREE.CylinderGeometry(0.08,0.12,1.6,5),
new THREE.MeshStandardMaterial({color:0x4c3526})
)

branch.position.y = 2.6 + i * 0.45
branch.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.8
branch.rotation.x = 0.4 - i * 0.25
tree.add(branch)
}

const y = getTerrainHeight(x,z)
tree.position.set(x,y,z)
tree.radius = 1.6

return tree

}

function createShrub(x,z,size,color){

const shrub = new THREE.Mesh(
new THREE.SphereGeometry(size,8,8),
new THREE.MeshStandardMaterial({color})
)

const y = getTerrainHeight(x,z)
shrub.position.set(x,y + size * 0.6,z)
shrub.scale.y = 0.7
shrub.radius = size * 0.7

return shrub

}

function createCactus(x,z,height){

const cactus = new THREE.Group()

const body = new THREE.Mesh(
new THREE.CylinderGeometry(0.34,0.42,height,7),
new THREE.MeshStandardMaterial({color:0x3e8d49})
)

body.position.y = height / 2
cactus.add(body)

const arm = new THREE.Mesh(
new THREE.CylinderGeometry(0.12,0.14,height * 0.45,6),
new THREE.MeshStandardMaterial({color:0x3e8d49})
)

arm.position.set(0.45,height * 0.58,0)
arm.rotation.z = -1.05
cactus.add(arm)

const y = getTerrainHeight(x,z)
cactus.position.set(x,y,z)
cactus.radius = 0.9

return cactus

}

function createSnowPillar(x,z,size){

const pillar = new THREE.Mesh(
new THREE.CylinderGeometry(size * 0.7,size,size * 2.4,9),
new THREE.MeshStandardMaterial({color:0xdfe8ef})
)

const y = getTerrainHeight(x,z)
pillar.position.set(x,y + size * 1.2,z)
pillar.radius = size * 0.8

return pillar

}

function createRock(x,z,size){

const rock = new THREE.Mesh(
new THREE.DodecahedronGeometry(size),
new THREE.MeshStandardMaterial({color:0x777777})
)

const y = getTerrainHeight(x,z)
rock.position.set(x,y + size * 0.45,z)
rock.radius = size

return rock
}

function createCrater(x,z,size){

const crater = new THREE.Mesh(
new THREE.CylinderGeometry(size * 1.6,size * 1.2,0.5,18,1,true),
new THREE.MeshStandardMaterial({
color:0x3b3029,
side:THREE.DoubleSide
})
)

const y = getTerrainHeight(x,z)
crater.position.set(x,y - 0.15,z)
crater.rotation.x = Math.PI / 2
crater.radius = size * 1.2

return crater

}

function createBattlePillar(x,z,height){

const pillar = new THREE.Group()

const base = new THREE.Mesh(
new THREE.BoxGeometry(1.8,0.5,1.8),
new THREE.MeshStandardMaterial({color:0x6f6258})
)

base.position.y = 0.25
pillar.add(base)

const body = new THREE.Mesh(
new THREE.CylinderGeometry(0.45,0.58,height,10),
new THREE.MeshStandardMaterial({color:0x8a7e74})
)

body.position.y = height / 2 + 0.5
body.rotation.z = (Math.random() - 0.5) * 0.25
pillar.add(body)

const y = getTerrainHeight(x,z)
pillar.position.set(x,y,z)
pillar.radius = 1.3

return pillar

}

function createBuilding(x,z,width,depth,height){

const building = new THREE.Group()

const body = new THREE.Mesh(
new THREE.BoxGeometry(width,height,depth),
new THREE.MeshStandardMaterial({color:0xc7b89f})
)

body.position.y = height / 2
building.add(body)

const roof = new THREE.Mesh(
new THREE.BoxGeometry(width + 0.5,0.6,depth + 0.5),
new THREE.MeshStandardMaterial({color:0x864a35})
)

roof.position.y = height + 0.3
building.add(roof)

const door = new THREE.Mesh(
new THREE.BoxGeometry(0.9,1.6,0.12),
new THREE.MeshStandardMaterial({color:0x4b2f21})
)

door.position.set(0,0.8,depth / 2 + 0.08)
building.add(door)

const y = getTerrainHeight(x,z)
building.position.set(x,y,z)
building.radius = Math.max(width,depth) * 0.55

return building

}

function createCityTile(x,z,size){

const tile = new THREE.Mesh(
new THREE.CylinderGeometry(size,size,0.2,6),
new THREE.MeshStandardMaterial({color:0x9b9385})
)

const y = getTerrainHeight(x,z)
tile.position.set(x,y + 0.04,z)
tile.rotation.y = Math.PI / 6
tile.radius = size * 0.82

return tile

}

function buildChunk(scene,chunkX,chunkZ){

const key = getChunkKey(chunkX,chunkZ)
const entries = []
const solidObstacles = []
const chunkSeed = chunkX * 9283 + chunkZ * 3643
const centerX = chunkX * WORLD_CHUNK_SIZE
const centerZ = chunkZ * WORLD_CHUNK_SIZE
const biome = getBiomeAt(centerX,centerZ)

if(biome === "forest"){
const treeCount = 10 + Math.floor(chunkRandom(chunkSeed + 1) * 5)
const rockCount = 3 + Math.floor(chunkRandom(chunkSeed + 2) * 3)

for(let i=0;i<treeCount;i++){
const rx = chunkRandom(chunkSeed + i * 13 + 11)
const rz = chunkRandom(chunkSeed + i * 17 + 29)
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const treeStyle = pickVariant(chunkSeed + i * 41 + 1001,[
{crownType:"round",crownScale:0.9,trunkHeight:3.1,trunkRadius:0.44,leafColor:0x228B22},
{crownType:"oval",crownScale:1.1,trunkHeight:3.8,trunkRadius:0.4,leafColor:0x3c9c46},
{crownType:"pine",crownScale:1.05,trunkHeight:4.2,trunkRadius:0.34,leafColor:0x1e6d33},
{crownType:"round",crownScale:1.3,trunkHeight:4.4,trunkRadius:0.52,leafColor:0x4cae4f,lean:0.08}
])
const tree = createTree(x,z,treeStyle)
addEntry(entries,solidObstacles,tree,true)
}

for(let i=0;i<rockCount;i++){
const rx = chunkRandom(chunkSeed + i * 19 + 47)
const rz = chunkRandom(chunkSeed + i * 23 + 61)
const size = 1 + chunkRandom(chunkSeed + i * 31 + 79) * 1.4
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const rock = createRock(x,z,size)
addEntry(entries,solidObstacles,rock,true)
}
}

if(biome === "plains"){
const treeCount = 4 + Math.floor(chunkRandom(chunkSeed + 21) * 3)
const shrubCount = 6 + Math.floor(chunkRandom(chunkSeed + 22) * 5)
const rockCount = 2 + Math.floor(chunkRandom(chunkSeed + 23) * 2)

for(let i=0;i<treeCount;i++){
const rx = chunkRandom(chunkSeed + i * 15 + 501)
const rz = chunkRandom(chunkSeed + i * 19 + 529)
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const tree = createTree(x,z,pickVariant(chunkSeed + i * 13 + 541,[
{crownType:"oval",crownScale:0.95,trunkHeight:3.4,trunkRadius:0.34,leafColor:0x82b54b},
{crownType:"round",crownScale:0.85,trunkHeight:2.8,trunkRadius:0.3,leafColor:0x72a240}
]))
addEntry(entries,solidObstacles,tree,true)
}

for(let i=0;i<shrubCount;i++){
const rx = chunkRandom(chunkSeed + i * 23 + 557)
const rz = chunkRandom(chunkSeed + i * 29 + 571)
const size = 0.55 + chunkRandom(chunkSeed + i * 31 + 587) * 0.55
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
addEntry(entries,solidObstacles,createShrub(x,z,size,0x7ca84c),false)
}

for(let i=0;i<rockCount;i++){
const rx = chunkRandom(chunkSeed + i * 33 + 601)
const rz = chunkRandom(chunkSeed + i * 37 + 617)
const size = 0.8 + chunkRandom(chunkSeed + i * 39 + 631) * 1
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const rock = createRock(x,z,size)
addEntry(entries,solidObstacles,rock,true)
}
}

if(biome === "desert"){
const cactusCount = 5 + Math.floor(chunkRandom(chunkSeed + 31) * 4)
const rockCount = 3 + Math.floor(chunkRandom(chunkSeed + 32) * 3)

for(let i=0;i<cactusCount;i++){
const rx = chunkRandom(chunkSeed + i * 17 + 701)
const rz = chunkRandom(chunkSeed + i * 23 + 719)
const height = 2.4 + chunkRandom(chunkSeed + i * 29 + 733) * 2.2
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const cactus = createCactus(x,z,height)
addEntry(entries,solidObstacles,cactus,true)
}

for(let i=0;i<rockCount;i++){
const rx = chunkRandom(chunkSeed + i * 31 + 751)
const rz = chunkRandom(chunkSeed + i * 37 + 769)
const size = 1 + chunkRandom(chunkSeed + i * 41 + 787) * 1.5
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const rock = createRock(x,z,size)
addEntry(entries,solidObstacles,rock,true)
}
}

if(biome === "snow"){
const pineCount = 7 + Math.floor(chunkRandom(chunkSeed + 41) * 4)
const pillarCount = 3 + Math.floor(chunkRandom(chunkSeed + 42) * 3)

for(let i=0;i<pineCount;i++){
const rx = chunkRandom(chunkSeed + i * 11 + 801)
const rz = chunkRandom(chunkSeed + i * 17 + 821)
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const tree = createTree(x,z,pickVariant(chunkSeed + i * 19 + 839,[
{crownType:"pine",crownScale:1.1,trunkHeight:4.4,trunkRadius:0.33,leafColor:0x365f47},
{crownType:"pine",crownScale:1.35,trunkHeight:5.4,trunkRadius:0.36,leafColor:0x2b5340}
]))
addEntry(entries,solidObstacles,tree,true)
}

for(let i=0;i<pillarCount;i++){
const rx = chunkRandom(chunkSeed + i * 23 + 857)
const rz = chunkRandom(chunkSeed + i * 29 + 877)
const size = 1 + chunkRandom(chunkSeed + i * 31 + 889) * 1.1
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const pillar = createSnowPillar(x,z,size)
addEntry(entries,solidObstacles,pillar,true)
}
}

if(biome === "swamp"){
const swampTreeCount = 6 + Math.floor(chunkRandom(chunkSeed + 51) * 4)
const shrubCount = 5 + Math.floor(chunkRandom(chunkSeed + 52) * 4)

for(let i=0;i<swampTreeCount;i++){
const rx = chunkRandom(chunkSeed + i * 13 + 901)
const rz = chunkRandom(chunkSeed + i * 19 + 919)
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const tree = createTree(x,z,pickVariant(chunkSeed + i * 23 + 937,[
{crownType:"swamp",crownScale:1.1,trunkHeight:4.1,trunkRadius:0.42,leafColor:0x58753b,trunkColor:0x5b4331,lean:0.12},
{crownType:"swamp",crownScale:0.9,trunkHeight:3.6,trunkRadius:0.36,leafColor:0x6a7f45,trunkColor:0x503a2b,lean:-0.09}
]))
addEntry(entries,solidObstacles,tree,true)
}

for(let i=0;i<shrubCount;i++){
const rx = chunkRandom(chunkSeed + i * 29 + 953)
const rz = chunkRandom(chunkSeed + i * 31 + 971)
const size = 0.7 + chunkRandom(chunkSeed + i * 37 + 983) * 0.6
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
addEntry(entries,solidObstacles,createShrub(x,z,size,0x5c7d48),false)
}
}

if(biome === "battle"){
const deadTreeCount = 4 + Math.floor(chunkRandom(chunkSeed + 3) * 4)
const pillarCount = 3 + Math.floor(chunkRandom(chunkSeed + 4) * 3)
const craterCount = 3 + Math.floor(chunkRandom(chunkSeed + 5) * 4)

for(let i=0;i<deadTreeCount;i++){
const rx = chunkRandom(chunkSeed + i * 13 + 111)
const rz = chunkRandom(chunkSeed + i * 17 + 129)
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const deadTree = createDeadTree(x,z)
addEntry(entries,solidObstacles,deadTree,true)
}

for(let i=0;i<pillarCount;i++){
const rx = chunkRandom(chunkSeed + i * 19 + 147)
const rz = chunkRandom(chunkSeed + i * 23 + 161)
const height = 3 + chunkRandom(chunkSeed + i * 29 + 173) * 4
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
const pillar = createBattlePillar(x,z,height)
addEntry(entries,solidObstacles,pillar,true)
}

for(let i=0;i<craterCount;i++){
const rx = chunkRandom(chunkSeed + i * 31 + 201)
const rz = chunkRandom(chunkSeed + i * 37 + 219)
const size = 1.4 + chunkRandom(chunkSeed + i * 41 + 227) * 1.7
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
addEntry(entries,solidObstacles,createCrater(x,z,size),false)
}
}

if(biome === "city"){
const buildingCount = 4 + Math.floor(chunkRandom(chunkSeed + 6) * 3)
const tileCount = 6 + Math.floor(chunkRandom(chunkSeed + 7) * 4)

for(let i=0;i<buildingCount;i++){
const rx = chunkRandom(chunkSeed + i * 11 + 301)
const rz = chunkRandom(chunkSeed + i * 17 + 319)
const width = 4 + chunkRandom(chunkSeed + i * 19 + 337) * 4
const depth = 4 + chunkRandom(chunkSeed + i * 23 + 349) * 4
const height = 5 + chunkRandom(chunkSeed + i * 29 + 367) * 9
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE * 0.78
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE * 0.78
const building = createBuilding(x,z,width,depth,height)
addEntry(entries,solidObstacles,building,true)
}

for(let i=0;i<tileCount;i++){
const rx = chunkRandom(chunkSeed + i * 31 + 401)
const rz = chunkRandom(chunkSeed + i * 37 + 419)
const size = 1.8 + chunkRandom(chunkSeed + i * 41 + 439) * 1.6
const x = centerX + (rx - 0.5) * WORLD_CHUNK_SIZE
const z = centerZ + (rz - 0.5) * WORLD_CHUNK_SIZE
addEntry(entries,solidObstacles,createCityTile(x,z,size),false)
}
}

const nearbyBiomes = {
forest:["plains","swamp","snow"],
plains:["forest","city","desert"],
desert:["plains","battle"],
snow:["forest","city"],
swamp:["forest","battle"],
battle:["desert","swamp"],
city:["plains","snow"]
}

nearbyBiomes[biome].forEach((nearBiome,index)=>{
const chance = getBlendAllowance(chunkSeed,1200 + index * 53)

if(chance < 0.72) return

const x =
centerX +
(chunkRandom(chunkSeed + 1300 + index * 19) - 0.5) * WORLD_CHUNK_SIZE

const z =
centerZ +
(chunkRandom(chunkSeed + 1400 + index * 23) - 0.5) * WORLD_CHUNK_SIZE

if(nearBiome === "plains"){
addEntry(entries,solidObstacles,createShrub(x,z,0.7,0x86ab57),false)
}

if(nearBiome === "forest"){
addEntry(entries,solidObstacles,createTree(x,z,{
crownType:"round",
crownScale:0.75,
trunkHeight:2.8,
trunkRadius:0.28,
leafColor:0x3e9243
}),true)
}

if(nearBiome === "swamp"){
addEntry(entries,solidObstacles,createShrub(x,z,0.85,0x627a48),false)
}

if(nearBiome === "desert"){
addEntry(entries,solidObstacles,createRock(x,z,0.9),true)
}

if(nearBiome === "snow"){
addEntry(entries,solidObstacles,createSnowPillar(x,z,0.7),true)
}

if(nearBiome === "battle"){
addEntry(entries,solidObstacles,createDeadTree(x,z),true)
}

if(nearBiome === "city"){
addEntry(entries,solidObstacles,createCityTile(x,z,1.4),false)
}
})

entries.forEach(entry=>scene.add(entry))
propChunks.set(key,{entries,obstacles:solidObstacles,biome})

}

export function createWorld(scene){
updateWorld(scene,{x:0,z:0})
}

export function updateWorld(scene,player){

const centerChunkX = Math.floor(player.x / WORLD_CHUNK_SIZE)
const centerChunkZ = Math.floor(player.z / WORLD_CHUNK_SIZE)
const needed = new Set()

for(let dz=-WORLD_CHUNK_RADIUS;dz<=WORLD_CHUNK_RADIUS;dz++){
for(let dx=-WORLD_CHUNK_RADIUS;dx<=WORLD_CHUNK_RADIUS;dx++){
const chunkX = centerChunkX + dx
const chunkZ = centerChunkZ + dz
const key = getChunkKey(chunkX,chunkZ)
needed.add(key)

if(!propChunks.has(key)){
buildChunk(scene,chunkX,chunkZ)
}
}
}

propChunks.forEach((chunk,key)=>{
if(needed.has(key)) return
chunk.entries.forEach(entry=>scene.remove(entry))
propChunks.delete(key)
})

rebuildObstacles()

}

/////////////////////////////
// COLISIONES
/////////////////////////////

export function checkCollisions(player){

obstacles.forEach(obj=>{

const dx =
player.mesh.position.x -
obj.position.x

const dz =
player.mesh.position.z -
obj.position.z

const dist =
Math.sqrt(dx*dx + dz*dz)

const minDist =
player.radius + obj.radius

if(dist < minDist){

const angle =
Math.atan2(dz,dx)

player.mesh.position.x =
obj.position.x +
Math.cos(angle) * minDist

player.mesh.position.z =
obj.position.z +
Math.sin(angle) * minDist

}

})

}
