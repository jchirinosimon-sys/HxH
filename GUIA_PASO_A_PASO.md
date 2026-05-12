# Guia Paso a Paso Para Levantar HxH Multiplayer

Esta guia esta escrita como si nunca hubieras programado antes.

## Que ya deje preparado por ti

Ya cree estos archivos para que no tengas que empezar desde cero:

- `.env`
- `package.json`
- `server.js`
- `multiplayer.js`
- `remotePlayer.js`

## Objetivo

Vas a hacer que tu juego:

- corra en un servidor con `Node.js`
- guarde datos en `MongoDB`
- permita conectar jugadores por multijugador simple

## Paso 1. Instalar Node.js

Node.js sirve para ejecutar el servidor del juego.

1. Abre tu navegador.
2. Entra a la pagina oficial:
   `https://nodejs.org`
3. Descarga la version `LTS`.
4. Instalala dando clic en `Next` hasta terminar.

## Paso 2. Revisar si Node.js se instalo bien

1. Abre `PowerShell`.
2. Escribe esto y presiona `Enter`:

```powershell
node -v
```

3. Luego escribe:

```powershell
npm -v
```

Si ambos muestran numeros, todo va bien.

## Paso 3. Instalar MongoDB

MongoDB sirve para guardar datos.

Tienes 2 opciones:

### Opcion A. MongoDB en tu computadora

1. Ve a:
   `https://www.mongodb.com/try/download/community`
2. Descarga MongoDB Community Server.
3. Instalala.
4. Durante la instalacion, deja activado que MongoDB se ejecute como servicio si esa opcion aparece.

### Opcion B. MongoDB Atlas

Si no quieres instalar MongoDB en tu PC:

1. Ve a:
   `https://www.mongodb.com/atlas`
2. Crea una cuenta.
3. Crea un cluster gratis.
4. Copia la cadena de conexion.

Si usas Atlas, despues me dices y te ayudo a cambiar la linea `MONGODB_URI` del archivo `.env`.

## Paso 4. Abrir la carpeta del juego

1. Abre `PowerShell`.
2. Entra a la carpeta del proyecto con este comando:

```powershell
cd "C:\Users\joaci\OneDrive\Desktop\HxH"
```

## Paso 5. Instalar las dependencias del proyecto

Esto descarga lo que el servidor necesita para funcionar.

En la misma ventana de `PowerShell`, escribe:

```powershell
npm install
```

Espera a que termine.

Cuando termine, vas a ver una carpeta nueva llamada `node_modules`.

## Paso 6. Revisar el archivo .env

Yo ya te deje creado el archivo `.env`.

Si usas MongoDB local, dejalo asi:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/hxh_open_world
```

Si usas MongoDB Atlas, cambia solo la segunda linea por la cadena que Atlas te da.

## Paso 7. Iniciar el servidor

En `PowerShell`, dentro de la carpeta del proyecto, escribe:

```powershell
npm start
```

Si todo sale bien, deberias ver algo parecido a esto:

```text
Mongo conectado
Servidor HxH en http://localhost:3000
```

## Paso 8. Abrir el juego

Con el servidor ya corriendo:

1. Abre tu navegador.
2. Escribe esta direccion:

```text
http://localhost:3000/?mp=1&room=sala1&name=TuNombre
```

Ejemplo:

```text
http://localhost:3000/?mp=1&room=sala1&name=Gon
```

## Paso 9. Entrar con otro jugador en la misma computadora

Para probar rapido:

1. Abre otra pestaña o otra ventana del navegador.
2. Escribe una URL parecida pero con otro nombre:

```text
http://localhost:3000/?mp=1&room=sala1&name=Killua
```

Si todo esta bien, deberias ver a los 2 jugadores.

## Paso 10. Entrar con un amigo desde otra computadora en la misma red

1. En tu PC, abre `PowerShell`.
2. Escribe:

```powershell
ipconfig
```

3. Busca algo como `IPv4 Address`.
4. Copia esa IP.

Ejemplo:

```text
192.168.1.50
```

5. Tu amigo debe abrir en su navegador:

```text
http://192.168.1.50:3000/?mp=1&room=sala1&name=Kurapika
```

Importante:
Los 2 deben estar conectados a la misma red Wi-Fi o red local.

## Paso 11. Si no funciona

Revisa estas cosas una por una:

1. Que `npm start` siga abierto en tu PowerShell.
2. Que `node -v` y `npm -v` funcionen.
3. Que MongoDB este instalado y ejecutandose.
4. Que el archivo `.env` exista.
5. Que abras la URL con `http://localhost:3000`.
6. Que si un amigo entra, use tu IP correcta.

## Paso 12. Si sale un error de firewall

Windows puede preguntarte si permites acceso a la red.

Si aparece esa ventana:

1. Marca red privada.
2. Presiona permitir acceso.

## Paso 13. Como apagar el servidor

En la ventana de PowerShell donde esta corriendo:

1. Presiona `Ctrl + C`

Eso apaga el servidor.

## Paso 14. Como volver a prenderlo otro dia

1. Abre PowerShell.
2. Entra a la carpeta del proyecto:

```powershell
cd "C:\Users\joaci\OneDrive\Desktop\HxH"
```

3. Ejecuta:

```powershell
npm start
```

## Lo siguiente que te recomiendo

Cuando ya confirmes que esto funciona, lo siguiente mejor seria:

1. Hacer que los enemigos tambien sean controlados por el servidor.
2. Guardar nivel, vida, Nen y progreso del jugador en MongoDB.
3. Crear login simple.
4. Crear salas privadas.

## Si te bloqueas

Si en cualquier paso te sale un error, mandame exactamente:

- el numero del paso donde te quedaste
- una foto o el texto del error

Y te digo que hacer sin saltarme nada.
