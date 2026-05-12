export function dealDamage(attacker, target, baseDamage){

/////////////////////////////
// DEFENSA BASE
/////////////////////////////

let defense = target.defense || 0

/////////////////////////////
// DEFENSA NEN
/////////////////////////////

if(target.isTen){
defense += 5
}

/////////////////////////////
// CALCULO FINAL
/////////////////////////////

let finalDamage = baseDamage - defense

if(finalDamage < 1){
finalDamage = 1
}

/////////////////////////////
// APLICAR DAÑO
/////////////////////////////

target.health -= finalDamage

/////////////////////////////
// MUERTE
/////////////////////////////

if(target.health <= 0){
target.health = 0
target.isDead = true
}

}

/////////////////////////////
// KNOCKBACK
/////////////////////////////

export function applyKnockback(target, direction, force){

if(!target.velocity) return

target.velocity.add(
direction.clone().multiplyScalar(force)
)

target.knockback = 10

}