import {
abilityOptions,
confirmAbilityName,
chooseConsequenceOption,
chooseAbilityOption,
chooseWeaknessOption,
consequenceOptions,
nenTypeInfo,
setPendingAbilityName,
weaknessOptions
} from "./playerStats.js"
import { getAbilityRuntime } from "./abilities.js"

export function createUI(player){
const root = document.getElementById("ui") || document.body

const hud = document.createElement("div")
hud.className = "hud"
root.appendChild(hud)

const title = document.createElement("div")
title.className = "hudTitle"
title.textContent = "Hunter Arena"
hud.appendChild(title)

const healthLabel = document.createElement("div")
healthLabel.className = "hudLabel"
hud.appendChild(healthLabel)

const healthBar = document.createElement("div")
healthBar.className = "bar playerHealth"
hud.appendChild(healthBar)

const health = document.createElement("div")
health.className = "barFill playerHealthFill"
healthBar.appendChild(health)

const nenLabel = document.createElement("div")
nenLabel.className = "hudLabel"
hud.appendChild(nenLabel)

const nenBar = document.createElement("div")
nenBar.className = "bar playerNen"
hud.appendChild(nenBar)

const nen = document.createElement("div")
nen.className = "barFill playerNenFill"
nenBar.appendChild(nen)

const meta = document.createElement("div")
meta.className = "hudMeta"
hud.appendChild(meta)

const controls = document.createElement("div")
controls.className = "controlsPanel"
controls.innerHTML =
"WASD mover | Q sprint Nen | Shift correr | Click atacar combo | Espacio saltar | F dash<br>" +
"T Ten | R Ren | Z Zetsu | P crear habilidad | N prueba Nen"
root.appendChild(controls)

const abilitiesPanel = document.createElement("div")
abilitiesPanel.className = "abilitiesPanel"
root.appendChild(abilitiesPanel)

const abilitiesTitle = document.createElement("div")
abilitiesTitle.className = "abilitiesTitle"
abilitiesPanel.appendChild(abilitiesTitle)

const abilitiesText = document.createElement("div")
abilitiesText.className = "abilitiesText"
abilitiesPanel.appendChild(abilitiesText)

const abilitiesOptions = document.createElement("div")
abilitiesOptions.className = "abilitiesOptions"
abilitiesPanel.appendChild(abilitiesOptions)

const abilityBuilderOverlay = document.createElement("div")
abilityBuilderOverlay.className = "abilityBuilderOverlay"
root.appendChild(abilityBuilderOverlay)

const abilityBuilderCard = document.createElement("div")
abilityBuilderCard.className = "abilityBuilderCard"
abilityBuilderCard.addEventListener("mousedown",event=>{
event.stopPropagation()
})
abilityBuilderCard.addEventListener("click",event=>{
event.stopPropagation()
})
abilityBuilderOverlay.appendChild(abilityBuilderCard)

const builderTitle = document.createElement("div")
builderTitle.className = "abilitiesTitle"
abilityBuilderCard.appendChild(builderTitle)

const builderText = document.createElement("div")
builderText.className = "abilitiesText"
abilityBuilderCard.appendChild(builderText)

const builderSummary = document.createElement("div")
builderSummary.className = "abilitySummary"
abilityBuilderCard.appendChild(builderSummary)

const builderOptions = document.createElement("div")
builderOptions.className = "abilitiesOptions"
abilityBuilderCard.appendChild(builderOptions)

const namingForm = document.createElement("div")
namingForm.className = "abilityNamingForm"
abilityBuilderCard.appendChild(namingForm)

const namingInput = document.createElement("input")
namingInput.className = "abilityNameInput"
namingInput.type = "text"
namingInput.maxLength = 10
namingInput.placeholder = "Nombre"
namingInput.addEventListener("input",event=>{
setPendingAbilityName(event.target.value)
})
namingForm.appendChild(namingInput)

const namingButton = document.createElement("button")
namingButton.type = "button"
namingButton.className = "abilityConfirmButton"
namingButton.textContent = "Crear tecnica"
namingButton.addEventListener("mousedown",event=>{
event.preventDefault()
event.stopPropagation()
})
namingButton.addEventListener("click",event=>{
event.preventDefault()
event.stopPropagation()
confirmAbilityName()
})
namingForm.appendChild(namingButton)

const equippedAbilities = document.createElement("div")
equippedAbilities.className = "equippedAbilities"
root.appendChild(equippedAbilities)

const nenTypePanel = document.createElement("div")
nenTypePanel.className = "nenTypePanel"
root.appendChild(nenTypePanel)

const nenTypeTitle = document.createElement("div")
nenTypeTitle.className = "nenTypeTitle"
nenTypePanel.appendChild(nenTypeTitle)

const nenTypeText = document.createElement("div")
nenTypeText.className = "nenTypeText"
nenTypePanel.appendChild(nenTypeText)

const abilityCooldownMap = {
golpe: 10,
patada: 10,
giro: 8,
velocidad: 9,
fuerza: 11,
resistencia_nen: 12,
onda: 10,
guardia: 11,
impulso: 8,
rafaga: 9
}

let lastAbilityViewState = ""
let lastBuilderOptionsStage = ""

function renderChoiceButtons(target,items,onClick){
target.innerHTML = ""

items.forEach(item=>{
const button = document.createElement("button")
button.type = "button"
button.className = "abilityChoice"
button.innerHTML =
`<span class="abilityChoiceTheme abilityTheme-${item.theme || "default"}">${item.theme || "base"}</span>` +
`<strong>${item.label}</strong><span>${item.description}</span>`
button.addEventListener("mousedown",event=>{
event.preventDefault()
event.stopPropagation()
})
button.addEventListener("click",event=>{
event.preventDefault()
event.stopPropagation()
onClick(item.id)
})
target.appendChild(button)
})
}

function getOptionLabel(list,id){
const match = list.find(item=>item.id === id)
return match ? match.label : "Pendiente"
}

function getPendingStateKey(pending){
if(!pending) return "none"
return [
pending.slot,
pending.stage,
pending.selectedAbility || "",
pending.selectedConsequence || "",
pending.selectedWeakness || "",
pending.abilityName || ""
].join("|")
}

const levelUpBanner = document.createElement("div")
levelUpBanner.className = "levelUpBanner"
root.appendChild(levelUpBanner)

const deathScreen = document.createElement("div")
deathScreen.className = "deathScreen"
deathScreen.innerHTML = "<div>Has caido en combate</div><div class='deathHint'>Recarga la pagina para volver a intentarlo</div>"
root.appendChild(deathScreen)

return {

update(){

const healthPercent =
(player.health / player.maxHealth) * 100

const nenPercent =
(player.nen / player.maxNen) * 100

health.style.width = Math.max(0,healthPercent) + "%"
nen.style.width = Math.max(0,nenPercent) + "%"

healthLabel.textContent =
`Vida ${Math.ceil(player.health)} / ${player.maxHealth}`

nenLabel.textContent =
`Nen ${Math.ceil(player.nen)} / ${player.maxNen}`

meta.textContent =
`Nivel ${player.level} | XP ${player.xp}/${player.xpToNext} | Estado ${player.nenState} | Tipo ${player.nenType || "No revelado"} | Bioma ${player.currentBiome || "forest"}`

deathScreen.style.display = player.isDead ? "flex" : "none"

levelUpBanner.textContent = player.levelUpMessage || ""
levelUpBanner.style.opacity = player.levelUpTimer > 0 ? "1" : "0"

const nenInfo = nenTypeInfo[player.nenType]
nenTypePanel.style.display = player.showNenTest ? "block" : "none"
nenTypeTitle.textContent =
player.nenType ? `Prueba del Vaso: ${player.nenType}` : "Prueba del Vaso"
nenTypeText.textContent = nenInfo
? `${nenInfo.description} Resultado: ${player.waterDivinationResult || nenInfo.water}`
: "Tu aura aun no fue revelada."

const pending = player.pendingAbilitySelection
const pendingStateKey = getPendingStateKey(pending)

equippedAbilities.innerHTML = ""

player.abilities.forEach(ability=>{
const chip = document.createElement("div")
chip.className = "equippedAbilityChip"
const runtime = getAbilityRuntime(player,ability.slot)
const cooldownRemaining = Math.max(0,runtime?.cooldownTimer || 0)
const activeRemaining = Math.max(0,runtime?.activeTimer || 0)
const cooldownMax = abilityCooldownMap[ability.abilityId] || 10
const fillRatio = activeRemaining > 0
? Math.min(1,activeRemaining / Math.max(1,cooldownMax * 0.55))
: cooldownRemaining > 0
? Math.max(0,1 - cooldownRemaining / cooldownMax)
: 1

chip.innerHTML =
`<div class="equippedAbilityHead"><span class="equippedAbilityKey">${ability.slot}</span><span class="equippedAbilityName">${ability.name || "Habilidad"}</span></div>` +
`<div class="equippedAbilityState">${activeRemaining > 0 ? `Activa ${activeRemaining.toFixed(1)}s` : cooldownRemaining > 0 ? `Recarga ${cooldownRemaining.toFixed(1)}s` : "Lista"}</div>` +
`<div class="equippedAbilityBar"><div class="equippedAbilityFill" style="width:${Math.round(fillRatio * 100)}%"></div></div>`
equippedAbilities.appendChild(chip)
})

if(pending){
abilitiesPanel.style.display = "block"
abilitiesTitle.textContent = `Habilidad ${pending.slot}`

if(pending.stage === "menu"){
abilitiesText.textContent =
`Tu espacio de habilidad ${pending.slot} esta listo. Presiona la tecla P para abrir el creador de tecnica que se activara con la tecla ${pending.slot}.`
abilitiesOptions.innerHTML = ""
abilityBuilderOverlay.style.display = "none"
}else{
abilitiesText.textContent =
`Edita tu habilidad ${pending.slot}. Elegiras tecnica, consecuencia y debilidad.`
abilitiesOptions.innerHTML = ""
abilityBuilderOverlay.style.display = "flex"
abilityBuilderCard.classList.add("abilityBuilderCardLive")
builderTitle.textContent = `Crear habilidad ${pending.slot}`
builderSummary.innerHTML =
`<div><strong>Tecnica:</strong> ${getOptionLabel(abilityOptions,pending.selectedAbility)}</div>` +
`<div><strong>Consecuencia:</strong> ${getOptionLabel(consequenceOptions,pending.selectedConsequence)}</div>` +
`<div><strong>Debilidad:</strong> ${getOptionLabel(weaknessOptions,pending.selectedWeakness)}</div>` +
`<div><strong>Nombre:</strong> ${pending.abilityName || "Pendiente"}</div>` +
`<div><strong>Activacion:</strong> Tecla ${pending.slot}</div>`

namingForm.style.display = pending.stage === "name" ? "grid" : "none"
namingInput.value = pending.stage === "name" ? (pending.abilityName || "") : namingInput.value

if(lastBuilderOptionsStage !== pending.stage){
if(pending.stage === "ability"){
builderText.textContent =
"Elige la base de tu tecnica. Cada una usa una animacion distinta al activarse."
renderChoiceButtons(builderOptions,abilityOptions,chooseAbilityOption)
}

if(pending.stage === "consequence"){
builderText.textContent =
"Ahora decide que provocara tu habilidad cuando la uses."
renderChoiceButtons(builderOptions,consequenceOptions,chooseConsequenceOption)
}

if(pending.stage === "weakness"){
builderText.textContent =
"Por ultimo, elige la debilidad que equilibrara esta tecnica."
renderChoiceButtons(builderOptions,weaknessOptions,chooseWeaknessOption)
}

if(pending.stage === "name"){
builderText.textContent =
"Ahora ponle un nombre corto a tu tecnica. Debe tener 10 letras o menos."
builderOptions.innerHTML = ""
}

lastBuilderOptionsStage = pending.stage
}

lastAbilityViewState = pendingStateKey
}
}else{
abilitiesPanel.style.display = "none"
abilityBuilderOverlay.style.display = "none"
namingForm.style.display = "none"
abilityBuilderCard.classList.remove("abilityBuilderCardLive")
lastAbilityViewState = "none"
lastBuilderOptionsStage = ""
}

}

}

}
