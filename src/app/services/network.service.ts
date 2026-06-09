import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Network } from '@capacitor/network';

@Injectable({
    providedIn: 'root'
})
export class NetworkService {
    //  para almacenar y emitir el estado actual de la conexión de red (inicia asumido en true/conectado)
    private online = new BehaviorSubject<boolean>(true);

    // Observable expuesto para que los componentes se suscriban a los cambios de red en tiempo real
    online$ = this.online.asObservable();

    constructor() {
        // Inicializa el oyente de red apenas se crea el servicio
        this.initNetworkListener();
    }

    /**
     * Inicializa el listener del estado de red usando el plugin Capacitor Network.
     * Consulta el estado inicial del dispositivo y registra un listener para cambios futuros.
     */
    async initNetworkListener() {
        // Obtiene el estado actual de la red de forma asíncrona
        const status = await Network.getStatus();
        // Emite el estado inicial al BehaviorSubject
        this.online.next(status.connected);

        // Registra un oyente para actualizar el estado cada vez que cambie la red del dispositivo
        Network.addListener('networkStatusChange', status => {
            console.log('Estado de la red cambiado:', status);
            // Emite el nuevo estado de conexión (true si está conectado, false en caso contrario)
            this.online.next(status.connected);
        });
    }

    /**
     * Retorna sincrónicamente el último valor conocido del estado de conexión de red.
     */
    isOnline(): boolean {
        return this.online.value;
    }
}