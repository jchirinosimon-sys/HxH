import http from "node:http"
import crypto from "node:crypto"

const PORT = Number(process.env.PORT || 8080)
const clients = new Map()

function createFrame(text){

const payload = Buffer.from(text)
let header

if(payload.length < 126){
header = Buffer.from([0x81,payload.length])
}else{
header = Buffer.alloc(4)
header[0] = 0x81
header[1] = 126
header.writeUInt16BE(payload.length,2)
}

return Buffer.concat([header,payload])

}

function decodeFrame(buffer){

const secondByte = buffer[1]
const masked = (secondByte & 0x80) !== 0
let payloadLength = secondByte & 0x7f
let offset = 2

if(payloadLength === 126){
payloadLength = buffer.readUInt16BE(offset)
offset += 2
}

let maskingKey = null

if(masked){
maskingKey = buffer.subarray(offset,offset + 4)
offset += 4
}

const payload = buffer.subarray(offset,offset + payloadLength)

if(masked){
for(let i=0;i<payload.length;i++){
payload[i] ^= maskingKey[i % 4]
}
}

return payload.toString("utf8")

}

function send(socket,payload){
socket.write(createFrame(JSON.stringify(payload)))
}

function broadcast(room,payload,excludeId=null){
clients.forEach(client=>{
if(client.room !== room) return
if(client.id === excludeId) return
send(client.socket,payload)
})
}

const server = http.createServer((req,res)=>{
res.writeHead(200,{"content-type":"text/plain"})
res.end("HxH multiplayer server online")
})

server.on("upgrade",(req,socket)=>{

const key = req.headers["sec-websocket-key"]

if(!key){
socket.destroy()
return
}

const accept = crypto
.createHash("sha1")
.update(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")
.digest("base64")

socket.write(
"HTTP/1.1 101 Switching Protocols\r\n" +
"Upgrade: websocket\r\n" +
"Connection: Upgrade\r\n" +
`Sec-WebSocket-Accept: ${accept}\r\n\r\n`
)

const id = crypto.randomUUID()
clients.set(id,{
id,
socket,
room:"lobby",
name:"Hunter",
player:{
id,
name:"Hunter",
x:0,
y:0,
z:0,
rotationY:0
}
})

socket.on("data",chunk=>{
const message = JSON.parse(decodeFrame(Buffer.from(chunk)))
const client = clients.get(id)
if(!client) return

if(message.type === "join"){
client.room = message.room || "hxh"
client.name = message.name || "Hunter"
client.player.name = client.name

const players = [...clients.values()]
.filter(other=>other.room === client.room && other.id !== id)
.map(other=>other.player)

send(socket,{
type:"welcome",
id,
players
})

broadcast(client.room,{
type:"playerJoined",
player: client.player
},id)
}

if(message.type === "state" && message.player){
client.player = {
...client.player,
...message.player,
id,
name: client.name
}

broadcast(client.room,{
type:"state",
player: client.player
},id)
}
})

socket.on("close",()=>{
const client = clients.get(id)
if(!client) return
clients.delete(id)
broadcast(client.room,{
type:"playerLeft",
id
},id)
})

socket.on("error",()=>{
const client = clients.get(id)
if(!client) return
clients.delete(id)
})

})

server.listen(PORT,()=>{
console.log(`HxH multiplayer server running on http://localhost:${PORT}`)
})
