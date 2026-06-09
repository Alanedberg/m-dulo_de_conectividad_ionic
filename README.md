# Detector de Estado de Red y Sincronización Offline (Asignación IV)

Este proyecto contiene la implementación de un módulo de conectividad WiFi resiliente para aplicaciones móviles híbridas desarrollado con **Ionic 8**, **Angular 20 (Standalone Components)** y **Capacitor**. 

Permite monitorear el estado de red en tiempo real, persistir registros localmente cuando el dispositivo está desconectado y realizar una sincronización automática y transparente con el servidor en el momento en que se restablece la conexión.

---

## 🎓 Información del Estudiante y Académica

* **Institución:** Universidad Abierta Para Adultos (UAPA)
* **Carrera:** Ingeniería en Software
* **Asignatura:** Programación de Dispositivos Móviles
* **Asignación:** Asignación IV (Módulo de Conectividad WiFi)
* **Estudiante:** Alan Edberg Cabrera
* **Matrícula:** 100072385

---

## 🎯 Objetivo de la Asignación

Implementar un módulo de conectividad en un proyecto **Ionic + Angular + Capacitor** que cumpla con:
1. **Detección del estado de la conexión de red** en tiempo real mediante un indicador visual dinámico.
2. **Manejo funcional de un modo offline**, persistiendo datos de forma local y simulando envíos al servidor cuando se detecte conexión activa.
3. **Sincronización automática** de la cola de datos pendientes inmediatamente al recuperar la señal de internet.
4. **Documentación técnica** detallada de la solución implementada.

---

## 🚀 Características Principales

* **Monitoreo en Tiempo Real:** Detección automática del estado de conexión de red utilizando el plugin nativo `@capacitor/network`.
* **Indicador Visual Dinámico:** Badge interactivo en la cabecera superior de la aplicación (`Conectado` en verde / `Desconectado` en rojo) con micro-animaciones pulsantes.
* **Persistencia Local Robusta:** Uso de `@ionic/storage-angular` ( IndexedDB / SQLite ) con control asíncrono para almacenar la cola de registros de manera segura cuando la red no está disponible.
* **Sincronización Automática Inteligente:** Orquestación reactiva mediante RxJS para despachar los registros pendientes al servidor simulado en el instante exacto en que vuelve internet, vaciando la base de datos local al finalizar con éxito.
* **Interfaz de Usuario Premium:** Diseño moderno y limpio libre de textos explicativos, simulando una interfaz de producción real con navegación inferior (tabs de *Inicio*, *Registros* y *Ajustes*).

---

## 🛠️ Tecnologías y Librerías Utilizadas

* **Ionic Framework v8.0.0** (Standalone Components)
* **Angular v20.0.0**
* **Capacitor Runtime v8.0.0**
* **Plugin Capacitor Network (`@capacitor/network` v8.0.1)**
* **Librería de Persistencia Local (`@ionic/storage-angular` v4.0.0)**
* **RxJS** para programación reactiva.

---

## 📐 Arquitectura de la Solución

El sistema se divide en tres capas de servicios independientes para mantener un código limpio y modular:


* **`NetworkService`:** Expone el estado a través del observable `online$` utilizando Capacitor Network.
* **`StorageService`:** Encapsula la base de datos local y maneja las lecturas, escrituras y borrados de la cola de pendientes.
* **`SyncService`:** Escucha a `NetworkService` y coordina con `StorageService` para vaciar y enviar los pendientes al volver online.

---

## 📥 Requisitos Previos e Instalación

Para ejecutar este proyecto en tu entorno local, asegúrate de tener instalado [Node.js](https://nodejs.org/) e [Ionic CLI](https://ionicframework.com/docs/intro/cli).

1. **Clonar el Repositorio:**
   ```bash
   git clone https://github.com/Alanedberg/m-dulo_de_conectividad_ionic.git
cd m-dulo_de_conectividad_ionic
   ```

2. **Instalar Dependencias:**
   ```bash
   npm install
   ```

3. **Ejecutar el Servidor de Desarrollo:**
   ```bash
   ionic serve
   ```
   La aplicación se abrirá automáticamente en tu navegador predeterminado (normalmente en `http://localhost:8100`).

---

