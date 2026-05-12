# HxH Multiplayer Setup

## Base elegida

- `Node.js`
- `Express`
- `Socket.IO`
- `MongoDB`

Esta base es buena para crecer hacia salas de hasta `50` jugadores por room.

## 1. Instalar Node.js

Instala Node.js `20+`.

## 2. Instalar MongoDB

Opciones:

- MongoDB Community local
- MongoDB Atlas en la nube

Si usas local, el valor por defecto ya sirve:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/hxh_open_world
```

## 3. Instalar dependencias

En la carpeta del proyecto:

```powershell
npm install
```

## 4. Configurar variables

Crea un archivo `.env` tomando como base `.env.example`.

Ejemplo:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/hxh_open_world
```

Nota:
Este servidor lee `process.env`, así que en Windows puedes exportar variables antes de correrlo o usar un gestor como `dotenv-cli` más adelante si quieres.

## 5. Levantar el servidor

```powershell
$env:PORT="3000"
$env:MONGODB_URI="mongodb://127.0.0.1:27017/hxh_open_world"
npm start
```

O en desarrollo:

```powershell
$env:PORT="3000"
$env:MONGODB_URI="mongodb://127.0.0.1:27017/hxh_open_world"
npm run dev
```

## 6. Abrir el juego

Abre en navegador:

```text
http://localhost:3000/?mp=1&room=sala1&name=TuNombre
```

Tu amigo puede entrar con:

```text
http://TU_IP_LOCAL:3000/?mp=1&room=sala1&name=SuNombre
```

Ejemplo:

```text
http://192.168.1.50:3000/?mp=1&room=sala1&name=Gon
```

## 7. Para jugar por internet

Opciones:

- abrir puertos del router y usar IP publica
- desplegar el servidor en Railway, Render, VPS o similar
- usar MongoDB Atlas para la base remota

## Lo que ya hace esta base

- sirve el juego con `Express`
- conecta clientes con `Socket.IO`
- crea salas por `room`
- limita cada sala a `50` jugadores
- sincroniza posicion y rotacion de jugadores
- guarda ultima posicion en `MongoDB` al salir

## Lo que conviene hacer despues

- sincronizar enemigos desde servidor, no desde cliente
- autoridad del servidor para combate y daño
- login real
- persistencia de stats, Nen, inventario y progreso
- interest management para enviar solo jugadores cercanos
- compresion y snapshots si luego quieres mas rendimiento

## Recomendacion para 50 jugadores

`50` jugadores se puede lograr, pero para que se sienta bien de verdad necesitas estas reglas:

- que el servidor mande el estado oficial
- que los enemigos se controlen en servidor
- que no envíes datos de todos a todos todo el tiempo
- que actualices a `10-20` ticks por segundo para red, no a cada frame

La base que te dejé ya va en esa dirección.
