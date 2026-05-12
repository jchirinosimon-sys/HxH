import { addXP } from "./playerStats.js"

const abilityConfig = {
golpe:{
duration: 5,
cooldown: 10
},
patada:{
duration: 5,
cooldown: 10
},
giro:{
duration: 0.5,
cooldown: 8
},
velocidad:{
duration: 5,
cooldown: 9
},
fuerza:{
duration: 5,
cooldown: 11
},
resistencia_nen:{
duration: 6,
cooldown: 12
},
onda:{
duration: 4.5,
cooldown: 10
},
guardia:{
duration: 5.5,
cooldown: 11
},
impulso:{
duration: 4.5,
cooldown: 8
},
rafaga:{
duration: 4,
cooldown: 9
}
}

const nenAffinityByAbility = {
golpe:"Intensificador",
fuerza:"Intensificador",
guardia:"Intensificador",
onda:"Emisor",
rafaga:"Emisor",
velocidad:"Transmutador",
impulso:"Transmutador",
giro:"Manipulador",
resistencia_nen:"Conjurador",
patada:"Especialista"
}

function getRuntime(player,slot){

if(!player.abilityRuntime[slot]){
player.abilityRuntime[slot] = {
activeTimer: 0,
cooldownTimer: 0
}
}

return player.abilityRuntime[slot]

}

function applyWeaknesses(player){

player.speedPenaltyMultiplier = 1
player.disableAuraSprint = false
player.maxHealthPenalty = 0
player.nenCostMultiplier = 1

player.abilities.forEach(ability=>{

if(ability.weaknessId === "menos_velocidad"){
player.speedPenaltyMultiplier *= 0.88
}

if(ability.weaknessId === "sin_q"){
player.disableAuraSprint = true
}

if(ability.weaknessId === "menos_vida"){
player.maxHealthPenalty += 12
}

if(ability.weaknessId === "mas_gasto_nen"){
player.nenCostMultiplier += 0.18
}

})

}

function activateAbility(player,ability){

const runtime = getRuntime(player,ability.slot)
const config = abilityConfig[ability.abilityId]

if(runtime.cooldownTimer > 0) return

const isAffinity = nenAffinityByAbility[ability.abilityId] === player.nenType
const isSpecialist = player.nenType === "Especialista"

runtime.activeTimer = config.duration * (isAffinity ? 1.2 : isSpecialist ? 1.08 : 1)
runtime.cooldownTimer = config.cooldown * (isAffinity ? 0.82 : isSpecialist ? 0.9 : 1)
player.justActivatedAbility = ability.slot
player.specialAbilityType = ability.abilityId
player.specialAbilityTimer = 0.48

if(ability.abilityId === "giro"){
player.spinAttackTimer = 0.42
}

}

function updateAbilityEffects(player,enemies,delta){

player.attackPowerBonus = 0
player.attackRangeBonus = 0
player.speedAbilityMultiplier = 1
player.nenDefenseBonus = 0
player.knockbackBonus = 0
player.stunBonus = 0
player.nenLeechAmount = 0
player.comboSpeedMultiplier = 1
player.nenTypePowerBonus = 0

player.abilities.forEach(ability=>{

const runtime = getRuntime(player,ability.slot)

if(runtime.cooldownTimer > 0){
runtime.cooldownTimer -= delta
}

if(runtime.activeTimer > 0){
runtime.activeTimer -= delta

if(ability.abilityId === "golpe"){
player.attackPowerBonus += 18
}

if(ability.abilityId === "patada"){
player.attackPowerBonus += 10
player.attackRangeBonus += 1.2
}

if(ability.abilityId === "velocidad"){
player.speedAbilityMultiplier *= 1.4
}

if(ability.abilityId === "fuerza"){
player.attackPowerBonus += 24
}

if(ability.abilityId === "resistencia_nen"){
player.nenDefenseBonus += 2
player.nenEfficiencyMultiplier = 0.55
}

if(ability.abilityId === "onda"){
player.attackRangeBonus += 2.4
player.knockbackBonus += 0.55
}

if(ability.abilityId === "guardia"){
player.nenDefenseBonus += 4
player.speedAbilityMultiplier *= 0.92
}

if(ability.abilityId === "impulso"){
player.speedAbilityMultiplier *= 1.55
player.comboSpeedMultiplier *= 1.2
}

if(ability.abilityId === "rafaga"){
player.attackPowerBonus += 14
player.attackRangeBonus += 0.85
player.knockbackBonus += 0.75
player.nenLeechAmount += 2
}

if(ability.consequenceId === "impacto"){
player.attackPowerBonus += 10
}

if(ability.consequenceId === "empuje"){
player.knockbackBonus += 1.05
}

if(ability.consequenceId === "aturdir"){
player.stunBonus += 0.25
}

if(ability.consequenceId === "drenaje"){
player.nenLeechAmount += 4
}

if(player.nenType === "Intensificador"){
player.attackPowerBonus += 4
player.nenDefenseBonus += 1
}

if(player.nenType === "Emisor"){
player.attackRangeBonus += 0.35
}

if(player.nenType === "Transmutador"){
player.speedAbilityMultiplier *= 1.05
}

if(player.nenType === "Manipulador"){
player.stunBonus += 0.08
}

if(player.nenType === "Conjurador"){
player.nenEfficiencyMultiplier *= 0.94
}

if(player.nenType === "Especialista"){
player.nenLeechAmount += 1
player.knockbackBonus += 0.1
}
}

})

if(player.spinAttackTimer > 0){
player.spinAttackTimer -= delta
player.mesh.rotation.y += 0.55

enemies.forEach(enemy=>{
if(enemy.dead || enemy.spinHitApplied) return

const dx = enemy.mesh.position.x - player.mesh.position.x
const dz = enemy.mesh.position.z - player.mesh.position.z
const distance = Math.sqrt(dx*dx + dz*dz)

if(distance > 3.1) return

enemy.spinHitApplied = true
enemy.hurtTimer = 0.18
enemy.hitCount += 1
enemy.health -= 28
enemy.mesh.position.x += (dx / Math.max(distance,0.001)) * (player.knockbackBonus || 0) * 0.45
enemy.mesh.position.z += (dz / Math.max(distance,0.001)) * (player.knockbackBonus || 0) * 0.45
enemy.hurtTimer += player.stunBonus || 0
player.nen = Math.min(player.maxNen,player.nen + (player.nenLeechAmount || 0))

if(enemy.health <= 0 || enemy.hitCount >= enemy.maxHits){
enemy.health = 0
enemy.mesh.visible = false
enemy.dead = true
addXP(25)
}
})
}else{
enemies.forEach(enemy=>{
enemy.spinHitApplied = false
})
}

player.justActivatedAbility = 0

}

export function getAbilityRuntime(player,slot){
if(!player?.abilityRuntime) return null
return player.abilityRuntime[slot] || null
}

export function requestAbilityUse(player,slot){

const ability = player.abilities.find(item=>item.slot === slot)
if(!ability) return

activateAbility(player,ability)

}

export function updateAbilities(player,enemies,delta){

if(!player.abilityRuntime){
player.abilityRuntime = {}
}

if(!player.abilities){
player.abilities = []
}

player.nenEfficiencyMultiplier = 1

applyWeaknesses(player)
updateAbilityEffects(player,enemies,delta)

}
