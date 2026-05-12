import { createEnemy } from "./enemy.js"

export const enemies = []

const ENEMY_CHUNK_SIZE = 120
const ENEMY_CHUNK_RADIUS = 2
const enemyChunks = new Map()

function getChunkKey(chunkX,chunkZ){
return `${chunkX},${chunkZ}`
}

function chunkRandom(seed){
const value = Math.sin(seed * 91.73) * 15731.743
return value - Math.floor(value)
}

function rebuildEnemyList(){
enemies.length = 0
enemyChunks.forEach(chunk=>{
chunk.enemies.forEach(enemy=>enemies.push(enemy))
})
}

function buildEnemyChunk(scene,chunkX,chunkZ){

const key = getChunkKey(chunkX,chunkZ)
const chunkSeed = chunkX * 6151 + chunkZ * 2377
const chunkEnemies = []
const amount = 2 + Math.floor(chunkRandom(chunkSeed + 1) * 3)

for(let i=0;i<amount;i++){
const rx = chunkRandom(chunkSeed + i * 11 + 5)
const rz = chunkRandom(chunkSeed + i * 17 + 9)
const x = chunkX * ENEMY_CHUNK_SIZE + (rx - 0.5) * ENEMY_CHUNK_SIZE
const z = chunkZ * ENEMY_CHUNK_SIZE + (rz - 0.5) * ENEMY_CHUNK_SIZE
const enemy = createEnemy(scene,x,z)
enemy.chunkKey = key
chunkEnemies.push(enemy)
}

enemyChunks.set(key,{enemies:chunkEnemies})

}

export function createEnemies(scene,player){
updateEnemySpawns(scene,player)
}

export function updateEnemySpawns(scene,player){

const centerChunkX = Math.floor(player.mesh.position.x / ENEMY_CHUNK_SIZE)
const centerChunkZ = Math.floor(player.mesh.position.z / ENEMY_CHUNK_SIZE)
const needed = new Set()

for(let dz=-ENEMY_CHUNK_RADIUS;dz<=ENEMY_CHUNK_RADIUS;dz++){
for(let dx=-ENEMY_CHUNK_RADIUS;dx<=ENEMY_CHUNK_RADIUS;dx++){
const chunkX = centerChunkX + dx
const chunkZ = centerChunkZ + dz
const key = getChunkKey(chunkX,chunkZ)
needed.add(key)

if(!enemyChunks.has(key)){
buildEnemyChunk(scene,chunkX,chunkZ)
}
}
}

enemyChunks.forEach((chunk,key)=>{
if(needed.has(key)) return
chunk.enemies.forEach(enemy=>{
scene.remove(enemy.mesh)
})
enemyChunks.delete(key)
})

rebuildEnemyList()

}
