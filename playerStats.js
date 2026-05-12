let playerStats = {

level: 1,
xp: 0,
xpToNext: 100,

health: 100,
maxHealth: 100,

aura: 50,
maxAura: 50,

nenType: null,
nenUnlocked: false,
displayName: "Hunter",
waterDivinationResult: "Tu aura aun no fue revelada.",
spawnPosition:{x:12,y:0,z:12},
levelUpMessage: "",
levelUpTimer: 0,
abilities: [],
pendingAbilitySelection: null

}

const abilityMilestones = [2,5,10]
export const nenTypeInfo = {
Intensificador:{
label:"Intensificador",
description:"Refuerza el cuerpo y aumenta capacidades naturales.",
water:"El agua aumenta y se desborda."
},
Emisor:{
label:"Emisor",
description:"Proyecta el aura fuera del cuerpo con mas estabilidad.",
water:"El color del agua cambia."
},
Transmutador:{
label:"Transmutador",
description:"Cambia las propiedades del aura para imitar otras sustancias.",
water:"El sabor del agua cambia."
},
Manipulador:{
label:"Manipulador",
description:"Controla seres vivos u objetos con el aura.",
water:"La hoja flotante se mueve."
},
Conjurador:{
label:"Conjurador",
description:"Materializa objetos fisicos a partir del aura.",
water:"Aparecen impurezas dentro del agua."
},
Especialista:{
label:"Especialista",
description:"Posee una expresion de aura unica y fuera de las otras categorias.",
water:"Sucede algo totalmente distinto."
}
}

export const abilityOptions = [
{
id: "golpe",
label: "Golpe",
description: "Aumenta mucho el dano de tus golpes por un momento.",
theme: "impacto"
},
{
id: "patada",
label: "Patada",
description: "Amplia tu alcance y potencia en ataques fisicos.",
theme: "movilidad"
},
{
id: "giro",
label: "Giro",
description: "Lanza un ataque circular para golpear cerca de ti.",
theme: "area"
},
{
id: "velocidad",
label: "Velocidad",
description: "Te mueves mucho mas rapido durante un corto tiempo.",
theme: "movilidad"
},
{
id: "fuerza",
label: "Fuerza",
description: "Aumenta tu fuerza general de combate temporalmente.",
theme: "impacto"
},
{
id: "resistencia_nen",
label: "Resistencia de Nen",
description: "Consume menos Nen y aguanta mejor durante unos segundos.",
theme: "defensa"
},
{
id: "onda",
label: "Onda",
description: "Expande tu aura hacia delante para ampliar el alcance del ataque.",
theme: "nen"
},
{
id: "guardia",
label: "Guardia",
description: "Endurece tu postura y reduce el dano recibido durante unos segundos.",
theme: "defensa"
},
{
id: "impulso",
label: "Impulso",
description: "Desata un impulso que acelera tus pasos y entradas al combate.",
theme: "movilidad"
},
{
id: "rafaga",
label: "Rafaga",
description: "Libera una descarga corta de aura que mezcla empuje y dano.",
theme: "nen"
}
]

export const weaknessOptions = [
{
id: "menos_velocidad",
label: "Menos velocidad",
description: "Te mueves mas lento de forma permanente."
},
{
id: "sin_q",
label: "Sin sprint Q",
description: "Pierdes el sprint de aura con la tecla Q."
},
{
id: "menos_vida",
label: "Menos vida",
description: "Tu vida maxima baja un poco."
},
{
id: "mas_gasto_nen",
label: "Mas gasto de Nen",
description: "Tus tecnicas consumen mas Nen."
}
]

export const consequenceOptions = [
{
id: "impacto",
label: "Impacto",
description: "La habilidad pega mucho mas fuerte."
},
{
id: "empuje",
label: "Empuje",
description: "La habilidad empuja a los enemigos al golpear."
},
{
id: "aturdir",
label: "Aturdir",
description: "La habilidad deja al enemigo mas tiempo aturdido."
},
{
id: "drenaje",
label: "Drenaje",
description: "La habilidad te devuelve un poco de Nen al conectar."
}
]

function checkAbilityMilestone(){

const nextSlot = playerStats.abilities.length
const milestone = abilityMilestones[nextSlot]

if(!milestone) return
if(playerStats.level < milestone) return
if(playerStats.pendingAbilitySelection) return

playerStats.pendingAbilitySelection = {
slot: nextSlot + 1,
stage: "menu",
selectedAbility: null,
selectedConsequence: null,
selectedWeakness: null,
abilityName: ""
}

}

/////////////////////////////
// OBTENER STATS
/////////////////////////////

export function getPlayerStats(){
return playerStats
}

export function hydratePlayerProfile(profile){
if(!profile) return

playerStats.level = Number(profile.level ?? playerStats.level)
playerStats.xp = Number(profile.xp ?? playerStats.xp)
playerStats.xpToNext = Number(profile.xpToNext ?? playerStats.xpToNext)
playerStats.health = Number(profile.health ?? playerStats.health)
playerStats.maxHealth = Number(profile.maxHealth ?? playerStats.maxHealth)
playerStats.aura = Number(profile.aura ?? playerStats.aura)
playerStats.maxAura = Number(profile.maxAura ?? playerStats.maxAura)
playerStats.nenType = profile.nenType || playerStats.nenType
playerStats.nenUnlocked = !!playerStats.nenType
playerStats.displayName = profile.displayName || profile.email || "Hunter"
playerStats.waterDivinationResult =
profile.waterDivinationResult ||
nenTypeInfo[playerStats.nenType]?.water ||
"Tu aura aun no fue revelada."
playerStats.spawnPosition = {
x: Number(profile.position?.x ?? 12),
y: Number(profile.position?.y ?? 0),
z: Number(profile.position?.z ?? 12)
}
playerStats.abilities = Array.isArray(profile.abilities) ? profile.abilities : []
}

export function buildProfilePayload(player,lastRoom){
return {
level: player.level,
xp: player.xp,
xpToNext: player.xpToNext,
health: player.health,
maxHealth: player.maxHealth,
aura: player.nen,
maxAura: player.maxNen,
abilities: player.abilities || [],
lastRoom: lastRoom || "hxh",
position:{
x: player.mesh.position.x,
y: player.mesh.position.y,
z: player.mesh.position.z
},
rotationY: player.mesh.rotation.y
}
}

/////////////////////////////
// AGREGAR EXPERIENCIA
/////////////////////////////

export function addXP(amount){

playerStats.xp += amount

if(playerStats.xp >= playerStats.xpToNext){

playerStats.xp = 0
playerStats.level++

playerStats.xpToNext = Math.floor(playerStats.xpToNext * 1.5)

playerStats.maxHealth += 10
playerStats.health = playerStats.maxHealth

playerStats.maxAura += 5
playerStats.aura = playerStats.maxAura
playerStats.levelUpMessage = "LEVEL UP!"
playerStats.levelUpTimer = 2.5

checkAbilityMilestone()

console.log("Nivel Subido:", playerStats.level)

}

}

export function openAbilityBuilder(){

if(!playerStats.pendingAbilitySelection) return

playerStats.pendingAbilitySelection.stage = "ability"

}

export function chooseAbilityOption(abilityId){

if(!playerStats.pendingAbilitySelection) return

playerStats.pendingAbilitySelection.selectedAbility = abilityId
playerStats.pendingAbilitySelection.stage = "consequence"

}

export function chooseConsequenceOption(consequenceId){

if(!playerStats.pendingAbilitySelection) return

playerStats.pendingAbilitySelection.selectedConsequence = consequenceId
playerStats.pendingAbilitySelection.stage = "weakness"

}

export function chooseWeaknessOption(weaknessId){

if(!playerStats.pendingAbilitySelection) return
if(!playerStats.pendingAbilitySelection.selectedAbility) return

playerStats.pendingAbilitySelection.selectedWeakness = weaknessId
playerStats.pendingAbilitySelection.stage = "name"

}

export function setPendingAbilityName(name){

if(!playerStats.pendingAbilitySelection) return

playerStats.pendingAbilitySelection.abilityName = String(name || "")
.replace(/[^a-zA-Z0-9]/g,"")
.slice(0,10)

}

export function confirmAbilityName(){

if(!playerStats.pendingAbilitySelection) return
if(!playerStats.pendingAbilitySelection.selectedAbility) return

const finalName =
playerStats.pendingAbilitySelection.abilityName ||
"Habilidad"

playerStats.abilities.push({
slot: playerStats.pendingAbilitySelection.slot,
abilityId: playerStats.pendingAbilitySelection.selectedAbility,
consequenceId: playerStats.pendingAbilitySelection.selectedConsequence,
weaknessId: playerStats.pendingAbilitySelection.selectedWeakness,
name: finalName
})

playerStats.pendingAbilitySelection = null

}

export function updateLevelUpTimer(delta){

if(playerStats.levelUpTimer <= 0) return

playerStats.levelUpTimer -= delta

if(playerStats.levelUpTimer <= 0){
playerStats.levelUpTimer = 0
playerStats.levelUpMessage = ""
}

}
