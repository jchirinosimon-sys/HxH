export function updateNen(player){

if(player.isDead) return

player.nenState = "Normal"

if(player.isTen){
player.nenState = "Ten"
}

/////////////////////////////
// REGEN
/////////////////////////////

if(!player.isRen){

player.nen += player.nenRegen

}

/////////////////////////////
// REN CONSUMO
/////////////////////////////

if(player.isRen){

player.nenState = "Ren"

let renCost = 0.1

if(player.nenType === "Conjurador"){
renCost *= 0.92
}

if(player.nenType === "Transmutador"){
renCost *= 0.95
}

player.nen -= renCost

if(player.nen <= 0){
player.isRen = false
}

}

/////////////////////////////
// ZETSU RECUPERACION RAPIDA
/////////////////////////////

if(player.isZetsu){

player.nenState = "Zetsu"

player.nen += player.nenType === "Manipulador" ? 0.34 : 0.3

}

/////////////////////////////
// LIMITES
/////////////////////////////

if(player.nen > player.maxNen){
player.nen = player.maxNen
}

if(player.nen < 0){
player.nen = 0
}

if(player.nen === 0){
player.qSprintLocked = true
player.isAuraSprinting = false
}

if(player.qSprintLocked && player.nen >= 4){
player.qSprintLocked = false
}

if(player.nen === 0 && player.isRen){
player.isRen = false
player.nenState = "Normal"
}

}
