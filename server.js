import express from "express"
import http from "node:http"
import mongoose from "mongoose"
import crypto from "node:crypto"
import { Server } from "socket.io"

const PORT = Number(process.env.PORT || 3000)
const MONGODB_URI =
process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hxh_open_world"
const MAX_PLAYERS_PER_ROOM = 50

const app = express()
const server = http.createServer(app)
const io = new Server(server,{
cors:{origin:"*"}
})

app.use(express.json())
app.use(express.static(process.cwd()))

const nenTypes = [
"Intensificador",
"Emisor",
"Transmutador",
"Manipulador",
"Conjurador",
"Especialista"
]

const waterDivinationByType = {
Intensificador:{
result:"El agua aumenta y se desborda.",
effect:"Intensificacion"
},
Emisor:{
result:"El color del agua cambia.",
effect:"Emision"
},
Transmutador:{
result:"El sabor del agua cambia.",
effect:"Transmutacion"
},
Manipulador:{
result:"La hoja flotante se mueve.",
effect:"Manipulacion"
},
Conjurador:{
result:"Aparecen impurezas en el agua.",
effect:"Conjuracion"
},
Especialista:{
result:"Sucede algo totalmente distinto.",
effect:"Especializacion"
}
}

const playerProfileSchema = new mongoose.Schema({
email:{type:String,required:true,unique:true},
passwordHash:{type:String,required:true},
displayName:{type:String,required:true},
nenType:{type:String,enum:nenTypes,required:true},
waterDivinationResult:{type:String,required:true},
level:{type:Number,default:1},
xp:{type:Number,default:0},
xpToNext:{type:Number,default:100},
health:{type:Number,default:100},
maxHealth:{type:Number,default:100},
aura:{type:Number,default:50},
maxAura:{type:Number,default:50},
abilities:{type:Array,default:[]},
lastRoom:{type:String,default:"hxh"},
position:{
x:{type:Number,default:12},
y:{type:Number,default:0},
z:{type:Number,default:12}
},
rotationY:{type:Number,default:0},
updatedAt:{type:Date,default:Date.now}
})

const PlayerProfile = mongoose.model("PlayerProfile",playerProfileSchema)
const rooms = new Map()
let mongoAvailable = false
const sessions = new Map()

function sanitizeUsername(value){
return String(value || "")
.trim()
.toLowerCase()
.replace(/[^a-z0-9_]/g,"")
.slice(0,18)
}

function sanitizeEmail(value){
return String(value || "")
.trim()
.toLowerCase()
.slice(0,120)
}

function isValidEmail(value){
return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function sanitizeDisplayName(value,username){
const base = String(value || username || "Hunter")
.trim()
.replace(/[^a-zA-Z0-9 ]/g,"")
.slice(0,18)

return base || username || "Hunter"
}

function hashPassword(password){
const salt = crypto.randomBytes(16).toString("hex")
const hash = crypto.scryptSync(password,salt,64).toString("hex")
return `${salt}:${hash}`
}

function verifyPassword(password,stored){
if(!stored?.includes(":")) return false
const [salt,expected] = stored.split(":")
const hash = crypto.scryptSync(password,salt,64).toString("hex")
return crypto.timingSafeEqual(Buffer.from(hash,"hex"),Buffer.from(expected,"hex"))
}

function createSession(userId){
const token = crypto.randomBytes(24).toString("hex")
sessions.set(token,{
userId,
createdAt: Date.now()
})
return token
}

function getTokenFromRequest(req){
const auth = req.headers.authorization || ""
if(auth.startsWith("Bearer ")){
return auth.slice(7)
}
return req.headers["x-session-token"] || ""
}

async function getProfileFromRequest(req){
const token = getTokenFromRequest(req)
if(!token || !sessions.has(token)) return null

const session = sessions.get(token)
if(!mongoAvailable) return null

try{
return await PlayerProfile.findById(session.userId)
}catch{
return null
}
}

function buildProfileResponse(profile){
return {
id: String(profile._id),
email: profile.email,
displayName: profile.displayName,
nenType: profile.nenType,
waterDivinationResult: profile.waterDivinationResult,
level: profile.level,
xp: profile.xp,
xpToNext: profile.xpToNext,
health: profile.health,
maxHealth: profile.maxHealth,
aura: profile.aura,
maxAura: profile.maxAura,
abilities: profile.abilities || [],
lastRoom: profile.lastRoom,
position: profile.position,
rotationY: profile.rotationY
}
}

function pickRandomNenType(){
return nenTypes[Math.floor(Math.random() * nenTypes.length)]
}

function getRoomState(roomId){

if(!rooms.has(roomId)){
rooms.set(roomId,{
players:new Map()
})
}

return rooms.get(roomId)

}

function serializePlayer(player){
return {
id: player.id,
name: player.name,
x: player.x,
y: player.y,
z: player.z,
rotationY: player.rotationY
}
}

async function savePlayerState(player){

if(!player?.profileId) return
if(!mongoAvailable) return

try{
await PlayerProfile.findByIdAndUpdate(
player.profileId,
{
lastRoom: player.room,
position:{
x: player.x,
y: player.y,
z: player.z
},
rotationY: player.rotationY,
updatedAt: new Date()
}
)
}catch(error){
console.error("No se pudo guardar jugador en Mongo:", error.message)
}

}

async function connectMongo(){

try{
await mongoose.connect(MONGODB_URI)
mongoAvailable = true
console.log("Mongo conectado")
}catch(error){
mongoAvailable = false
console.error("No se pudo conectar a Mongo:", error.message)
console.error("El servidor seguira corriendo sin persistencia completa.")
}

}

app.post("/api/register",async (req,res)=>{
const email = sanitizeEmail(req.body?.email)
const password = String(req.body?.password || "")
const displayName = sanitizeDisplayName(req.body?.displayName,email.split("@")[0])

if(!isValidEmail(email)){
res.status(400).json({message:"Debes escribir un correo valido."})
return
}

if(password.length < 4){
res.status(400).json({message:"La contrasena debe tener al menos 4 caracteres."})
return
}

if(!mongoAvailable){
res.status(503).json({message:"MongoDB no esta disponible en este momento."})
return
}

try{
const existing = await PlayerProfile.findOne({email}).lean()
if(existing){
res.status(409).json({message:"Ese correo ya esta registrado."})
return
}

const nenType = pickRandomNenType()
const waterInfo = waterDivinationByType[nenType]

const profile = await PlayerProfile.create({
email,
passwordHash: hashPassword(password),
displayName,
nenType,
waterDivinationResult: waterInfo.result
})

const token = createSession(String(profile._id))

res.json({
token,
profile: buildProfileResponse(profile)
})
}catch(error){
console.error("Error al crear cuenta:", error.message)
res.status(500).json({message:"No se pudo crear la cuenta."})
}
})

app.post("/api/login",async (req,res)=>{
const email = sanitizeEmail(req.body?.email)
const password = String(req.body?.password || "")

if(!isValidEmail(email)){
res.status(400).json({message:"Debes escribir un correo valido."})
return
}

if(!mongoAvailable){
res.status(503).json({message:"MongoDB no esta disponible en este momento."})
return
}

try{
const profile = await PlayerProfile.findOne({email})
if(!profile || !verifyPassword(password,profile.passwordHash)){
res.status(401).json({message:"Correo o contrasena incorrectos."})
return
}

const token = createSession(String(profile._id))
res.json({
token,
profile: buildProfileResponse(profile)
})
}catch(error){
console.error("Error al iniciar sesion:", error.message)
res.status(500).json({message:"No se pudo iniciar sesion."})
}
})

app.get("/api/me",async (req,res)=>{
const profile = await getProfileFromRequest(req)

if(!profile){
res.status(401).json({message:"Sesion no valida."})
return
}

res.json({
profile: buildProfileResponse(profile)
})
})

app.post("/api/logout",(req,res)=>{
const token = getTokenFromRequest(req)
if(token){
sessions.delete(token)
}
res.json({ok:true})
})

app.post("/api/profile/save",async (req,res)=>{
const profile = await getProfileFromRequest(req)

if(!profile){
res.status(401).json({message:"Sesion no valida."})
return
}

const payload = req.body?.profile || {}

profile.level = Number(payload.level ?? profile.level)
profile.xp = Number(payload.xp ?? profile.xp)
profile.xpToNext = Number(payload.xpToNext ?? profile.xpToNext)
profile.health = Number(payload.health ?? profile.health)
profile.maxHealth = Number(payload.maxHealth ?? profile.maxHealth)
profile.aura = Number(payload.aura ?? profile.aura)
profile.maxAura = Number(payload.maxAura ?? profile.maxAura)
profile.abilities = Array.isArray(payload.abilities) ? payload.abilities : profile.abilities
profile.lastRoom = String(payload.lastRoom || profile.lastRoom || "hxh")
profile.position = {
x: Number(payload.position?.x ?? profile.position.x ?? 12),
y: Number(payload.position?.y ?? profile.position.y ?? 0),
z: Number(payload.position?.z ?? profile.position.z ?? 12)
}
profile.rotationY = Number(payload.rotationY ?? profile.rotationY ?? 0)
profile.updatedAt = new Date()

await profile.save()

res.json({
ok:true,
profile: buildProfileResponse(profile)
})
})

io.on("connection",socket=>{

let currentPlayer = null

socket.on("join",async payload=>{

const roomId = payload?.room || "hxh"
const sessionToken = payload?.token || socket.handshake.auth?.token || ""
const room = getRoomState(roomId)

if(room.players.size >= MAX_PLAYERS_PER_ROOM){
socket.emit("roomFull",{
message:`La sala ${roomId} ya llego al limite de ${MAX_PLAYERS_PER_ROOM} jugadores.`
})
return
}

let savedProfile = null

if(mongoAvailable && sessionToken && sessions.has(sessionToken)){
try{
const session = sessions.get(sessionToken)
savedProfile = await PlayerProfile.findById(session.userId).lean()
}catch(error){
savedProfile = null
}
}

const playerName =
savedProfile?.displayName ||
payload?.name ||
`Hunter-${socket.id.slice(0,4)}`

currentPlayer = {
id: socket.id,
profileId: savedProfile?._id ? String(savedProfile._id) : null,
room: roomId,
name: playerName,
x: savedProfile?.position?.x ?? 12,
y: savedProfile?.position?.y ?? 0,
z: savedProfile?.position?.z ?? 12,
rotationY: savedProfile?.rotationY ?? 0,
nenType: savedProfile?.nenType || null
}

socket.join(roomId)
room.players.set(socket.id,currentPlayer)

socket.emit("welcome",{
id: socket.id,
player: serializePlayer(currentPlayer),
players:[...room.players.values()]
.filter(player=>player.id !== socket.id)
.map(serializePlayer)
})

socket.to(roomId).emit("playerJoined",{
player: serializePlayer(currentPlayer)
})

})

socket.on("state",payload=>{

if(!currentPlayer || !payload?.player) return

currentPlayer.x = payload.player.x ?? currentPlayer.x
currentPlayer.y = payload.player.y ?? currentPlayer.y
currentPlayer.z = payload.player.z ?? currentPlayer.z
currentPlayer.rotationY =
payload.player.rotationY ?? currentPlayer.rotationY

socket.to(currentPlayer.room).emit("state",{
player: serializePlayer(currentPlayer)
})

})

socket.on("disconnect",async ()=>{

if(!currentPlayer) return

const room = rooms.get(currentPlayer.room)

if(room){
room.players.delete(socket.id)

if(room.players.size === 0){
rooms.delete(currentPlayer.room)
}
}

socket.to(currentPlayer.room).emit("playerLeft",{
id: socket.id
})

await savePlayerState(currentPlayer)
})

})

connectMongo().finally(()=>{
server.listen(PORT,()=>{
console.log(`Servidor HxH en http://localhost:${PORT}`)
})
})
