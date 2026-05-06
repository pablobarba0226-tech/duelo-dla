# DUELO DLA — Servidor Local
## Instrucciones de instalación y uso

---

## REQUISITOS
- **Node.js** instalado en tu computadora  
  Descarga: https://nodejs.org (versión LTS recomendada)
- Todos los dispositivos (PC y celulares) en la **misma red WiFi**

---

## CÓMO INICIAR

### Windows
1. Descarga y descomprime la carpeta `duelo-app`
2. Haz doble clic en **INICIAR.bat**
3. Se abrirá automáticamente el navegador con la pantalla del profesor

### Mac / Linux
1. Abre la Terminal en la carpeta `duelo-app`
2. Ejecuta: `npm install` (solo la primera vez)
3. Luego: `node server.js`
4. Abre http://localhost:3000 en el navegador

---

## USO EN CLASE

### Pantalla del PROFESOR (tu PC, proyectada)
- Se abre automáticamente en `http://localhost:3000`
- Verás los QR a la izquierda, la pregunta al centro y los votos en vivo a la derecha
- Botones del topbar para ajustar puntos y nombres de equipo
- Botón **SIGUIENTE PREGUNTA** avanza el flujo
- Al terminar la pregunta → **VER RESPUESTA** → decides quién gana el punto

### Pantalla del ESTUDIANTE (celulares)
- Escanean el QR de su equipo (A o B) o ingresan la URL manualmente
- Escriben su **nombre y apellido completo**
- Votan cuando aparece la pregunta de su equipo
- Ven la respuesta correcta y el conteo de votos al finalizar

---

## DIRECCIÓN MANUAL (si el QR no funciona)
La terminal mostrará algo así:
```
Estudiantes: http://192.168.1.15:3000/student
QR Equipo A: http://192.168.1.15:3000/qr/a
QR Equipo B: http://192.168.1.15:3000/qr/b
```
Los estudiantes pueden escribir esa URL directamente en su navegador  
y agregar `?team=a` o `?team=b` para pre-seleccionar su equipo.

---

## REGISTRO DE ESTUDIANTES
La lista de nombres aparece en tiempo real en el panel izquierdo.  
Al terminar la sesión puedes copiar los nombres para asignar puntos extra.

---

## SOLUCIÓN DE PROBLEMAS
- **Los celulares no se conectan**: verifica que estén en la misma red WiFi que tu PC
- **El QR no carga**: usa la URL manual de la terminal
- **Puerto ocupado**: cambia `PORT = 3000` en `server.js` a otro número (ej: 3001)
"# duelo-dla" 
"# duelo-dla" 
"# duelo-dla" 
