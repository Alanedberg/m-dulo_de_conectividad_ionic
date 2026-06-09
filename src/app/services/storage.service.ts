import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
    providedIn: 'root'
})
export class StorageService {
    // Almacena la instancia activa de la base de datos de Ionic Storage
    private _storage: Storage | null = null;
    
    // Promesa para controlar y centralizar el proceso de inicialización, evitando condiciones de carrera
    private initPromise: Promise<Storage> | null = null;

    constructor(private storage: Storage) {
        // Dispara la inicialización del motor de base de datos inmediatamente
        this.init();
    }

    /**
     * Inicializa asíncronamente el módulo de almacenamiento.
     * Crea la base de datos local (envuelve IndexedDB, SQLite o WebSQL automáticamente).
     */
    async init(): Promise<Storage> {
        if (this.initPromise) {
            return this.initPromise; // Si ya se está inicializando o ya terminó, devuelve la misma promesa
        }
        this.initPromise = this.storage.create().then((createdStorage) => {
            this._storage = createdStorage;
            return createdStorage;
        });
        return this.initPromise;
    }

    /**
     * Helper asíncrono para retornar de forma segura la instancia del storage.
     * Asegura que el proceso de creación haya finalizado antes de interactuar con la base de datos.
     */
    async getStorage(): Promise<Storage> {
        if (!this._storage) {
            await this.init();
        }
        return this._storage!;
    }

    /**
     * Guarda un registro en la cola local de pendientes.
     * @param data Objeto con el registro (nombre, fecha).
     */
    async guardarPendiente(data: any) {
        const storage = await this.getStorage();
        // Obtiene la lista actual de registros pendientes o crea un array vacío
        const pendientes = await storage.get('pendientes') || [];
        // Inserta el nuevo registro a la cola local
        pendientes.push(data);
        // Sobrescribe la cola local en la base de datos persistida
        await storage.set('pendientes', pendientes);
    }

    /**
     * Obtiene el listado completo de registros guardados localmente pendientes de envío.
     */
    async obtenerPendientes() {
        const storage = await this.getStorage();
        return await storage.get('pendientes') || [];
    }

    /**
     * Remueve/limpia todos los registros pendientes de la cola local tras sincronizarse con éxito.
     */
    async limpiarPendientes() {
        const storage = await this.getStorage();
        await storage.remove('pendientes');
    }
}