import { createPlayer } from "./player.js"
import { getTerrainHeight } from "./terrain.js"

let players = {}

/////////////////////////////
// CREAR JUGADOR LOCAL
/////////////////////////////

export function createLocalPlayer(scene){

const player = createPlayer(scene)

player.id = "local"
player.isLocal = true

/////////////////////////////
// POSICION SPAWN
/////////////////////////////

const spawnX = 0
const spawnZ = 0

const terrainHeight = getTerrainHeight(spawnX, spawnZ)

player.mesh.position.set(
spawnX,
terrainHeight + 1,
spawnZ
)

players["local"] = player

return player

}

/////////////////////////////
// FUTURO MULTIPLAYER
/////////////////////////////

export function createRemotePlayer(id, scene){

const player = createPlayer(scene)

player.id = id
player.isLocal = false

players[id] = player

return player

}

/////////////////////////////
// OBTENER JUGADORES
/////////////////////////////

export function getPlayers(){
return players
}

/////////////////////////////
// OBTENER JUGADOR LOCAL
/////////////////////////////

export function getLocalPlayer(){
return players["local"]
}