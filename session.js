const TOKEN_KEY = "hxh_session_token"
const PROFILE_KEY = "hxh_profile_cache"

function getToken(){
return localStorage.getItem(TOKEN_KEY) || ""
}

function setToken(token){
if(token){
localStorage.setItem(TOKEN_KEY,token)
}else{
localStorage.removeItem(TOKEN_KEY)
}
}

function setCachedProfile(profile){
if(profile){
localStorage.setItem(PROFILE_KEY,JSON.stringify(profile))
}else{
localStorage.removeItem(PROFILE_KEY)
}
}

export function getCachedProfile(){
try{
return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null")
}catch{
return null
}
}

export async function apiRequest(path,options = {}){
const headers = new Headers(options.headers || {})
headers.set("Content-Type","application/json")

const token = getToken()
if(token){
headers.set("Authorization",`Bearer ${token}`)
}

const response = await fetch(path,{
...options,
headers
})

const data = await response.json().catch(()=>({}))

if(!response.ok){
throw new Error(data.message || "No se pudo completar la solicitud.")
}

return data
}

export async function registerUser(payload){
const data = await apiRequest("/api/register",{
method:"POST",
body: JSON.stringify(payload)
})
setToken(data.token)
setCachedProfile(data.profile)
return data.profile
}

export async function loginUser(payload){
const data = await apiRequest("/api/login",{
method:"POST",
body: JSON.stringify(payload)
})
setToken(data.token)
setCachedProfile(data.profile)
return data.profile
}

export async function fetchCurrentProfile(){
const data = await apiRequest("/api/me",{
method:"GET"
})
setCachedProfile(data.profile)
return data.profile
}

export async function saveProfile(profile){
const data = await apiRequest("/api/profile/save",{
method:"POST",
body: JSON.stringify({profile})
})
setCachedProfile(data.profile)
return data.profile
}

export function saveProfileNow(profile){
const token = getToken()
if(!token) return

const payload = JSON.stringify({profile})

setCachedProfile({
...(getCachedProfile() || {}),
...profile
})

if(navigator.sendBeacon){
const blob = new Blob([payload],{type:"application/json"})
fetch("/api/profile/save",{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":`Bearer ${token}`
},
body: blob,
keepalive:true
}).catch(()=>{})
return
}

fetch("/api/profile/save",{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":`Bearer ${token}`
},
body: payload,
keepalive:true
}).catch(()=>{})
}

export async function logoutUser(){
try{
await apiRequest("/api/logout",{
method:"POST",
body: JSON.stringify({})
})
}catch{}

setToken("")
setCachedProfile(null)
}

export function getSessionToken(){
return getToken()
}
