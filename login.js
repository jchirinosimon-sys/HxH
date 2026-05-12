import { fetchCurrentProfile, loginUser, registerUser } from "./session.js"

const form = document.getElementById("authForm")
const status = document.getElementById("authStatus")
const tabs = [...document.querySelectorAll(".authTab")]
const displayNameField = document.getElementById("displayNameField")
const displayNameInput = document.getElementById("displayNameInput")
const emailInput = document.getElementById("emailInput")
const passwordInput = document.getElementById("passwordInput")
const submitButton = document.getElementById("authSubmit")

let mode = "login"

function setMode(nextMode){
mode = nextMode
tabs.forEach(tab=>{
tab.classList.toggle("active",tab.dataset.mode === mode)
})
displayNameField.style.display = mode === "register" ? "grid" : "none"
submitButton.textContent = mode === "register" ? "Crear cuenta" : "Entrar"
status.textContent = ""
}

tabs.forEach(tab=>{
tab.addEventListener("click",()=>{
setMode(tab.dataset.mode)
})
})

form.addEventListener("submit",async event=>{
event.preventDefault()
status.textContent = "Procesando..."

try{
if(mode === "register"){
await registerUser({
displayName: displayNameInput.value,
email: emailInput.value,
password: passwordInput.value
})
}else{
await loginUser({
email: emailInput.value,
password: passwordInput.value
})
}

window.location.href = "/index.html"
}catch(error){
status.textContent = error.message
}
})

try{
await fetchCurrentProfile()
window.location.href = "/index.html"
}catch{}
