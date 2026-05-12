import { createRemotePlayer } from "./remotePlayer.js"
import { getSessionToken } from "./session.js"

export function initMultiplayer(scene,player){

const url = new URL(window.location.href)
const room = url.searchParams.get("room") || "hxh"
const name =
player.displayName ||
url.searchParams.get("name") ||
`Hunter-${Math.floor(Math.random()*999)}`
const enabled = url.searchParams.get("mp") === "1"

const remotePlayers = new Map()
let socket = null
let localId = null
let sendTimer = 0

function upsertRemote(state){
if(!state || !state.id || state.id === localId) return

let remote = remotePlayers.get(state.id)

if(!remote){
remote = createRemotePlayer(scene,state.name || "Hunter")
remotePlayers.set(state.id,remote)
}

remote.setState(state)
}

function removeRemote(id){
const remote = remotePlayers.get(id)
if(!remote) return
remote.dispose()
remotePlayers.delete(id)
}

function connect(){
if(!enabled) return

if(typeof window.io !== "function"){
console.warn("Socket.IO no esta disponible en el cliente.")
return
}

socket = window.io({
transports:["websocket"],
auth:{
token:getSessionToken()
}
})

socket.on("connect",()=>{
socket.emit("join",{room,name,token:getSessionToken()})
})

socket.on("welcome",data=>{
localId = data.id
data.players.forEach(upsertRemote)
})

socket.on("playerJoined",data=>{
upsertRemote(data.player)
})

socket.on("state",data=>{
upsertRemote(data.player)
})

socket.on("playerLeft",data=>{
removeRemote(data.id)
})

socket.on("roomFull",data=>{
console.warn(data.message)
})

socket.on("disconnect",()=>{
localId = null
})
}

connect()

return {

update(delta){

remotePlayers.forEach(remote=>remote.update(delta))

if(!enabled) return

sendTimer -= delta

if(sendTimer > 0) return
if(!socket || !socket.connected) return

sendTimer = 0.05

socket.emit("state",{
player:{
id: localId,
name,
x: player.mesh.position.x,
y: player.mesh.position.y,
z: player.mesh.position.z,
rotationY: player.mesh.rotation.y
}
})

}

}

}
