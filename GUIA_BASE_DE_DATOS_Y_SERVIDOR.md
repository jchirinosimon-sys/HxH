# Guia Base de Datos y Servidor Para HxH

Esta guia esta hecha como si fuera para alguien que nunca ha programado.

Aqui no vamos a hablar raro.
Vamos a ir paso por paso.

## 1. Que ya tienes creado en tu proyecto

Yo ya te deje armada la base principal de esto:

- [server.js](/C:/Users/joaci/OneDrive/Desktop/HxH/server.js)
- [package.json](/C:/Users/joaci/OneDrive/Desktop/HxH/package.json)
- [session.js](/C:/Users/joaci/OneDrive/Desktop/HxH/session.js)
- [login.html](/C:/Users/joaci/OneDrive/Desktop/HxH/login.html)
- [login.js](/C:/Users/joaci/OneDrive/Desktop/HxH/login.js)
- [game.js](/C:/Users/joaci/OneDrive/Desktop/HxH/game.js)
- [.env.example](/C:/Users/joaci/OneDrive/Desktop/HxH/.env.example)

Eso significa que no empiezas desde cero.
La base del servidor y la base del login ya existen.

## 2. Que hace cada archivo

### [server.js](/C:/Users/joaci/OneDrive/Desktop/HxH/server.js)

Este es el cerebro del servidor.

Hace estas cosas:

- levanta el servidor con `Node.js`
- conecta con `MongoDB`
- permite crear cuenta
- permite iniciar sesion
- guarda datos del jugador
- prepara el proyecto para multijugador

### [package.json](/C:/Users/joaci/OneDrive/Desktop/HxH/package.json)

Aqui estan las dependencias del proyecto.

Por ejemplo:

- `express`
- `mongoose`
- `socket.io`

Tambien dice como arrancar el servidor con:

```powershell
npm start
```

### [login.html](/C:/Users/joaci/OneDrive/Desktop/HxH/login.html)

Esta es la pantalla donde el jugador:

- crea cuenta
- inicia sesion

### [login.js](/C:/Users/joaci/OneDrive/Desktop/HxH/login.js)

Hace que el formulario funcione.

Cuando pones tu correo y tu contrasena:

- envia los datos al servidor
- recibe la respuesta
- te mete al juego si todo esta bien

### [session.js](/C:/Users/joaci/OneDrive/Desktop/HxH/session.js)

Se encarga de guardar la sesion del jugador en el navegador.

Eso sirve para que:

- no tengas que iniciar sesion cada segundo
- el juego sepa quien eres
- el servidor pueda guardar tu progreso

### [game.js](/C:/Users/joaci/OneDrive/Desktop/HxH/game.js)

Este es el archivo principal del juego.

Ahora hace algo importante:

- antes de dejarte entrar, revisa si tienes sesion
- si no tienes sesion, te manda al login

## 3. Que programas necesitas instalar

Para que todo funcione, necesitas 3 cosas:

1. `Visual Studio Code`
2. `Node.js`
3. `MongoDB`

## 4. Como abrir el proyecto en Visual Studio Code

### Paso 1

Abre `Visual Studio Code`.

### Paso 2

Arriba a la izquierda, busca:

```text
File > Open Folder
```

### Paso 3

Abre esta carpeta:

```text
C:\Users\joaci\OneDrive\Desktop\HxH
```

### Paso 4

Ahora en el panel izquierdo vas a ver todos tus archivos.

Los mas importantes para esta parte son:

- `server.js`
- `login.html`
- `login.js`
- `session.js`
- `.env`

## 5. Como instalar Node.js

`Node.js` sirve para correr el servidor.

### Paso 1

Ve a la pagina oficial de Node.js.

### Paso 2

Descarga la version `LTS`.

### Paso 3

Instalala dando clic en `Next` hasta terminar.

### Paso 4

Abre una terminal en VS Code.

En el menu de arriba:

```text
Terminal > New Terminal
```

### Paso 5

Escribe esto:

```powershell
node -v
```

Luego esto:

```powershell
npm -v
```

Si salen numeros, ya quedo.

## 6. Como instalar MongoDB

`MongoDB` es la base de datos.
Aqui se va a guardar:

- correo
- contrasena en forma segura
- tipo de Nen
- habilidades
- progreso
- posicion del jugador

### Opcion A. MongoDB en tu computadora

Esta es la mejor si quieres practicar localmente.

### Paso 1

Instala `MongoDB Community Server`.

### Paso 2

Cuando lo instales, deja activa la opcion para que funcione como servicio si aparece.

### Paso 3

Cuando termine, normalmente Mongo se ejecuta solo.

## 7. Revisar el archivo `.env`

Debes tener un archivo llamado `.env`.

Si no existe, crea uno en Visual Studio Code.

### Como crear el archivo

1. En VS Code, clic derecho en la carpeta del proyecto.
2. Elige `New File`.
3. Escribe:

```text
.env
```

4. Dentro pega esto:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/hxh_open_world
```

## 8. Instalar las dependencias del proyecto

En la terminal de VS Code, asegurate de estar en la carpeta del proyecto.

Debe verse algo asi:

```powershell
PS C:\Users\joaci\OneDrive\Desktop\HxH>
```

Ahora escribe:

```powershell
npm install
```

Esto descarga todo lo que necesita el servidor.

## 9. Como arrancar el servidor

Cuando termine `npm install`, escribe:

```powershell
npm start
```

Si todo sale bien, deberias ver algo parecido a esto:

```text
Mongo conectado
Servidor HxH en http://localhost:3000
```

## 10. Si el servidor dice que Mongo no esta disponible

Si ves algo parecido a:

```text
MongoDB no esta disponible en este momento
```

o

```text
No se pudo conectar a Mongo
```

entonces pasa esto:

- el servidor del juego si existe
- pero la base de datos no esta encendida

En ese caso:

1. primero debes encender MongoDB
2. luego apagar el servidor con `Ctrl + C`
3. volver a correr:

```powershell
npm start
```

## 11. Como entrar al login

Con el servidor ya encendido, abre tu navegador y entra aqui:

```text
http://localhost:3000/login.html
```

Ahí veras:

- iniciar sesion
- crear cuenta

## 12. Como crear una cuenta

En la pantalla de login:

1. presiona `Crear cuenta`
2. escribe tu nombre visible
3. escribe tu correo
4. escribe tu contrasena
5. presiona el boton

Si todo va bien:

- la cuenta se guarda en MongoDB
- se le asigna un tipo de Nen
- tu sesion queda iniciada
- te manda al juego

## 13. Como iniciar sesion

En la pantalla de login:

1. presiona `Iniciar sesion`
2. escribe tu correo
3. escribe tu contrasena
4. presiona entrar

Si esta bien:

- el sistema encuentra tu cuenta
- carga tu perfil
- entra al juego

## 14. Que se guarda del jugador

Ahora mismo el servidor ya esta pensado para guardar:

- correo
- contrasena protegida
- nombre visible
- tipo de Nen
- resultado de la prueba del vaso
- nivel
- xp
- vida
- Nen
- habilidades
- sala
- posicion

## 15. Como saber si la base de datos si esta funcionando

Haz esta prueba:

1. crea una cuenta
2. entra al juego
3. muévete un poco
4. cierra el juego
5. vuelve a iniciar sesion

Si todo esta bien:

- deberias volver con tu perfil guardado

## 16. Como ver el codigo en Visual Studio Code

Si quieres revisar la parte del registro:

abre [server.js](/C:/Users/joaci/OneDrive/Desktop/HxH/server.js)

Busca estas rutas:

```js
app.post("/api/register"
app.post("/api/login"
app.get("/api/me"
app.post("/api/profile/save"
```

Esas son las partes del servidor que trabajan con la cuenta del jugador.

## 17. Resumen simple

Piensalo asi:

- `login.html` = la pantalla
- `login.js` = envia lo que escribes
- `server.js` = recibe los datos y decide si estan bien
- `MongoDB` = guarda todo
- `game.js` = abre el juego con tu perfil

## 18. Lo que te recomiendo hacer ahorita

Haz esto en este orden:

1. abre el proyecto en VS Code
2. revisa que exista `.env`
3. ejecuta `npm install`
4. ejecuta `npm start`
5. entra a `http://localhost:3000/login.html`
6. crea una cuenta

## 19. Si algo falla

Si te sale error, mandame exactamente estas 3 cosas:

1. lo que aparece en la terminal de VS Code
2. la direccion exacta que abriste en el navegador
3. el mensaje exacto del login

Y yo te digo que hacer, paso por paso, sin saltarme nada.
