import { Injectable } from '@angular/core';
import { NetworkService } from './network.service';
import { StorageService } from './storage.service';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SyncService {
  // Subject para emitir los registros sincronizados exitosamente con el servidor simulado
  private syncSubject = new Subject<any[]>();

  // permite a la interfaz (UI) recibir los registros que acaban de sincronizarse
  sync$ = this.syncSubject.asObservable();

  //  para almacenar y emitir si hay un proceso de sincronización activo
  private syncing = new BehaviorSubject<boolean>(false);

  // Observable para que la UI reaccione mostrando barras de progreso o indicadores visuales
  syncing$ = this.syncing.asObservable();

  constructor(
    private networkService: NetworkService,
    private storageService: StorageService
  ) {
    // Inicializa el escuchador de red para reconexiones automáticas
    this.initSyncListener();
  }

  /**
     * Escucha las variaciones del estado de red en tiempo real.
     * Detecta transiciones donde el estado previo era sin conexión (offline) y el actual es con conexión (online),
     * disparando automáticamente la sincronización de la base de datos local.
     */
  private initSyncListener() {
    let wasOffline = false;

    // Se suscribe al estado de red expuesto por NetworkService
    this.networkService.online$.subscribe(async (isOnline) => {
      // Si el dispositivo vuelve a estar online y antes estaba offline, se auto-sincroniza
      if (isOnline && wasOffline) {
        console.log('¡Conexión restablecida! Iniciando sincronización automática...');
        await this.sincronizar();
      }
      // Actualiza la variable de control para la próxima transición
      wasOffline = !isOnline;
    });
  }

  /**
     * Coordina el proceso de envío de datos pendientes almacenados en el storage local.
     * Simula una llamada de red de 2 segundos hacia un servidor externo.
     */
  async sincronizar(): Promise<boolean> {
    // Si ya existe una sincronización en curso, abortar para evitar envíos duplicados
    if (this.syncing.value) return false;

    // Obtener todos los registros guardados en la cola local de pendientes
    const pendientes = await this.storageService.obtenerPendientes();
    if (pendientes.length === 0) {
      console.log('No hay datos pendientes para sincronizar.');
      return false;
    }

    // Marca el inicio del proceso de sincronización (cambia el loader a true)
    this.syncing.next(true);

    try {
      // Simula el envío de datos mediante un delay controlado de 2 segundos
      console.log('Enviando datos al servidor:', pendientes);
      await new Promise(resolve => setTimeout(resolve, 2000));

      //  Limpiar cola local primero en base de datos para asegurar el orden
      await this.storageService.limpiarPendientes();
      console.log('Sincronización exitosa. Cola local limpia.');

      //  Emitir evento de éxito hacia la UI conteniendo los registros sincronizados
      this.syncSubject.next(pendientes);
      return true;
    } catch (error) {
      console.error('Error durante la sincronización:', error);
      return false;
    } finally {
      // Desactiva el indicador de carga al terminar (exitoso o fallido)
      this.syncing.next(false);
    }
  }
}
