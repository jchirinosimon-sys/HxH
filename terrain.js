import * as THREE from "./three.js"

const CHUNK_SIZE = 120
const CHUNK_SEGMENTS = 36
const CHUNK_RADIUS = 2
const terrainChunks = new Map()
const biomeColors = {
forest: new THREE.Color(0x2f8f4e),
battle: new THREE.Color(0x7a6757),
city: new THREE.Color(0xb8ae9c),
plains: new THREE.Color(0x8fad59),
desert: new THREE.Color(0xd6be7f),
snow: new THREE.Color(0xe6eef5),
swamp: new THREE.Color(0x4d6b42)
}
const biomeNames = ["forest","battle","city","plains","desert","snow","swamp"]

function clamp01(value){
return Math.max(0,Math.min(1,value))
}

function smoothstep(edge0,edge1,x){
const t = clamp01((x - edge0) / (edge1 - edge0))
return t * t * (3 - 2 * t)
}

function getBiomeSignals(x,z){

const zoneSignal =
Math.sin(x * 0.0028) +
Math.cos(z * 0.0023) +
Math.sin((x + z) * 0.0017)

const climateSignal =
Math.sin(x * 0.0011 - z * 0.0017) +
Math.cos(z * 0.0014) +
Math.sin((x - z) * 0.0015)

return {zoneSignal,climateSignal}

}

function getBiomeWeight(targetBiome,zoneSignal,climateSignal){

if(targetBiome === "city"){
return smoothstep(0.85,1.35,zoneSignal)
}

if(targetBiome === "battle"){
return 1 - smoothstep(-0.85,-0.2,zoneSignal)
}

if(targetBiome === "snow"){
return smoothstep(0.95,1.45,climateSignal)
}

if(targetBiome === "plains"){
const lower = smoothstep(0.15,0.6,climateSignal)
const upper = 1 - smoothstep(0.85,1.25,climateSignal)
return lower * upper
}

if(targetBiome === "desert"){
return 1 - smoothstep(-1.3,-0.7,climateSignal)
}

if(targetBiome === "swamp"){
const lower = 1 - smoothstep(-0.75,-0.25,climateSignal)
const upper = smoothstep(-1.05,-0.6,climateSignal)
return lower * upper
}

return 0

}

function getBiomeBlendData(x,z){

const {zoneSignal,climateSignal} = getBiomeSignals(x,z)
const weights = {}
let total = 0

biomeNames.forEach(biome=>{
const weight = getBiomeWeight(biome,zoneSignal,climateSignal)
weights[biome] = weight
total += weight
})

weights.forest = Math.max(0.18,1 - total)
total += weights.forest

biomeNames.forEach(biome=>{
weights[biome] /= total
})

let dominantBiome = "forest"
let dominantWeight = weights.forest

biomeNames.forEach(biome=>{
if(weights[biome] > dominantWeight){
dominantBiome = biome
dominantWeight = weights[biome]
}
})

const sortedWeights =
Object.values(weights).sort((a,b)=>b-a)

const blendStrength = 1 - Math.max(0,sortedWeights[0] - sortedWeights[1]) * 2.2

return {
weights,
dominantBiome,
blendStrength: clamp01(blendStrength)
}

}

function getBoundaryMountainHeight(x,z,blendStrength){

if(blendStrength <= 0.04){
return 0
}

const ridgeNoise =
Math.sin(x * 0.05) * 0.9 +
Math.cos(z * 0.043) * 0.7 +
Math.sin((x - z) * 0.032) * 0.55

return blendStrength * (3.4 + ridgeNoise * 0.55)

}

function getChunkKey(chunkX,chunkZ){
return `${chunkX},${chunkZ}`
}

function sampleHeight(x,z){

const blendData = getBiomeBlendData(x,z)
const weights = blendData.weights
const boundaryMountainHeight =
getBoundaryMountainHeight(x,z,blendData.blendStrength)

const largeWaves =
Math.sin(x * 0.018) * 5.5 +
Math.cos(z * 0.015) * 4.2

const mediumRidges =
Math.sin((x + z) * 0.03) * 2.8 +
Math.cos((x - z) * 0.026) * 2.3

const mountainMask =
Math.max(0,Math.sin(x * 0.006) + Math.cos(z * 0.005))

const mountains =
mountainMask * 8.5 +
Math.sin(x * 0.06) * Math.cos(z * 0.05) * 1.8

const baseTerrain = largeWaves + mediumRidges + mountains

const forestHeight = baseTerrain

const battleHeight =
baseTerrain * 0.75 - 0.6

const cityHeight =
baseTerrain * 0.28 + Math.sin(x * 0.01) * 0.8

const plainsHeight =
baseTerrain * 0.55 + Math.sin(x * 0.014) * 0.8

const desertHeight =
baseTerrain * 0.38 +
Math.sin(x * 0.035 + z * 0.012) * 1.6 +
Math.cos(z * 0.03) * 1.2

const snowHeight =
baseTerrain * 1.18 + 4.5

const swampHeight =
baseTerrain * 0.24 - 1.6

const blendedHeight =
forestHeight * weights.forest +
battleHeight * weights.battle +
cityHeight * weights.city +
plainsHeight * weights.plains +
desertHeight * weights.desert +
snowHeight * weights.snow +
swampHeight * weights.swamp

return blendedHeight + boundaryMountainHeight

}

export function getBiomeAt(x,z){
return getBiomeBlendData(x,z).dominantBiome

}

function buildChunkMesh(scene,chunkX,chunkZ){

const geometry = new THREE.PlaneGeometry(
CHUNK_SIZE,
CHUNK_SIZE,
CHUNK_SEGMENTS,
CHUNK_SEGMENTS
)

geometry.rotateX(-Math.PI / 2)

const centerX = chunkX * CHUNK_SIZE
const centerZ = chunkZ * CHUNK_SIZE
const positions = geometry.attributes.position
const colors = []

for(let i=0;i<positions.count;i++){

const localX = positions.getX(i)
const localZ = positions.getZ(i)
const worldX = centerX + localX
const worldZ = centerZ + localZ
positions.setY(i,sampleHeight(worldX,worldZ))

const blendData = getBiomeBlendData(worldX,worldZ)
const color = new THREE.Color(0,0,0)

biomeNames.forEach(biome=>{
color.add(
biomeColors[biome].clone().multiplyScalar(blendData.weights[biome])
)
})

colors.push(color.r,color.g,color.b)

}

positions.needsUpdate = true
geometry.setAttribute(
"color",
new THREE.Float32BufferAttribute(colors,3)
)
geometry.computeVertexNormals()

const material = new THREE.MeshStandardMaterial({
vertexColors:true
})

const mesh = new THREE.Mesh(geometry,material)
mesh.position.set(centerX,0,centerZ)
mesh.receiveShadow = true
scene.add(mesh)

terrainChunks.set(getChunkKey(chunkX,chunkZ),mesh)

}

export function createTerrain(scene){
updateTerrain(scene,{x:0,z:0})
}

export function updateTerrain(scene,player){

const centerChunkX = Math.floor(player.x / CHUNK_SIZE)
const centerChunkZ = Math.floor(player.z / CHUNK_SIZE)
const needed = new Set()

for(let dz=-CHUNK_RADIUS;dz<=CHUNK_RADIUS;dz++){
for(let dx=-CHUNK_RADIUS;dx<=CHUNK_RADIUS;dx++){

const chunkX = centerChunkX + dx
const chunkZ = centerChunkZ + dz
const key = getChunkKey(chunkX,chunkZ)
needed.add(key)

if(!terrainChunks.has(key)){
buildChunkMesh(scene,chunkX,chunkZ)
}

}
}

terrainChunks.forEach((mesh,key)=>{
if(needed.has(key)) return
scene.remove(mesh)
mesh.geometry.dispose()
mesh.material.dispose()
terrainChunks.delete(key)
})

}

export function getTerrainHeight(x,z){
return sampleHeight(x,z)
}
