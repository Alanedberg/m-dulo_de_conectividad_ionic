import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonGrid, IonRow, IonCol,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput,
  IonButton, IonIcon, IonBadge, IonList, IonLabel, IonToast, IonProgressBar, IonFooter, IonButtons,
  IonTabBar, IonTabButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  wifiOutline, cloudOfflineOutline, cloudDoneOutline, saveOutline, 
  syncOutline, trashOutline, homeOutline, listOutline, settingsOutline 
} from 'ionicons/icons';
import { NetworkService } from '../services/network.service';
import { StorageService } from '../services/storage.service';
import { SyncService } from '../services/sync.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonGrid, IonRow, IonCol,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput,
    IonButton, IonIcon, IonBadge, IonList, IonLabel, IonToast, IonProgressBar, IonFooter, IonButtons,
    IonTabBar, IonTabButton
  ],
})
export class HomePage implements OnInit, OnDestroy {

  nombreInput: string = '';

  // Estado local que indica si el dispositivo tiene conexión a internet
  isOnline: boolean = true;

  // Estado local que indica si hay una sincronización activa en curso
  isSyncing: boolean = false;

  // registros pendientes guardados en el almacenamiento local
  pendientes: any[] = [];

  // registros enviados/sincronizados con éxito en la sesión actual
  sincronizados: any[] = [];

  // Mensaje a mostrar 
  toastMessage: string = '';

  // Controla la visibilidad del Toast
  isToastOpen: boolean = false;

  // Color del Toast de acuerdo al estado 
  toastColor: string = 'dark';

  // Icono dinámico 
  toastIcon: string = '';

  // Administrador de suscripciones 
  private subs = new Subscription();

  constructor(
    private networkService: NetworkService,
    private storageService: StorageService,
    private syncService: SyncService
  ) {
    // Registro de los iconos SVG 
    addIcons({
      wifiOutline,
      cloudOfflineOutline,
      cloudDoneOutline,
      saveOutline,
      syncOutline,
      trashOutline,
      homeOutline,
      listOutline,
      settingsOutline
    });
  }

  async ngOnInit() {
    //  Suscripción en tiempo real al observable de estado de red
    this.subs.add(
      this.networkService.online$.subscribe((online) => {
        this.isOnline = online;
        if (!online) {
          this.mostrarToast('Dispositivo sin conexión. Los registros se guardarán de forma local.', 'warning', 'cloud-offline-outline');
        }
      })
    );

    //  Suscripción al estado del proceso de sincronización 
    this.subs.add(
      this.syncService.syncing$.subscribe((syncing) => {
        this.isSyncing = syncing;
      })
    );

    //  Suscripción a eventos exitosos de auto-sincronización
    this.subs.add(
      this.syncService.sync$.subscribe((itemsSincronizados) => {
        // Añade los elementos recién sincronizados a la lista de éxito con fecha de sincronización
        this.sincronizados = [
          ...itemsSincronizados.map(item => ({ ...item, fechaSync: new Date() })),
          ...this.sincronizados
        ];
        // Recarga la lista local (que ahora estará vacía)
        this.cargarPendientes();
        this.mostrarToast(
          `¡Sincronización completada! (${itemsSincronizados.length} registros subidos)`,
          'success',
          'cloud-done-outline'
        );
      })
    );

    // Carga inicial de datos locales almacenados previamente
    await this.cargarPendientes();
  }

  ngOnDestroy() {
    // Desactiva todas las suscripciones activas al destruir el componente
    this.subs.unsubscribe();
  }

  /**
   * Obtiene la cola de registros locales pendientes del servicio de almacenamiento
   */
  async cargarPendientes() {
    this.pendientes = await this.storageService.obtenerPendientes();
  }

  /**
   * Procesa la inserción del formulario.
   * Si está conectado, lo envía directo; si está desconectado, lo encola en local.
   */
  async guardar() {
    if (!this.nombreInput.trim()) {
      this.mostrarToast('Ingresa un nombre válido.', 'danger', 'warning-outline');
      return;
    }

    const nuevoRegistro = {
      nombre: this.nombreInput.trim(),
      fecha: new Date()
    };

    if (this.isOnline) {
      // Caso Online: Simulación de post inmediato al servidor
      this.mostrarToast('Enviando registro...', 'primary', 'sync-outline');

      // Delay simulado de red (1 segundo)
      setTimeout(() => {
        this.sincronizados = [
          { ...nuevoRegistro, fechaSync: new Date() },
          ...this.sincronizados
        ];
        this.mostrarToast('¡Guardado con éxito!', 'success', 'cloud-done-outline');
      }, 1000);

    } else {
      // Caso Offline: Persiste en la base de datos local y refresca la cola en UI
      await this.storageService.guardarPendiente(nuevoRegistro);
      await this.cargarPendientes();
      this.mostrarToast('Guardado en la cola local de pendientes.', 'warning', 'save-outline');
    }

    // Limpia el input del formulario
    this.nombreInput = '';
  }

  /**
   * Ejecuta manualmente la sincronización si hay conexión a internet y registros encolados
   */
  async forzarSincronizacion() {
    if (!this.isOnline) {
      this.mostrarToast('Sin conexión a internet para sincronizar.', 'danger', 'cloud-offline-outline');
      return;
    }

    this.mostrarToast('Sincronizando datos...', 'primary', 'sync-outline');
    const exito = await this.syncService.sincronizar();

    if (!exito) {
      this.mostrarToast('Sin datos pendientes por sincronizar.', 'medium', 'sync-outline');
    }
  }

  /**
   * Vacia por completo la cola de datos local (limpieza manual)
   */
  async limpiarColaLocal() {
    await this.storageService.limpiarPendientes();
    await this.cargarPendientes();
    this.mostrarToast('Cola local vaciada.', 'danger', 'trash-outline');
  }

  /**
   * Helper reutilizable para configurar y abrir los avisos visuales 
   */
  mostrarToast(mensaje: string, color: string, icono: string) {
    this.toastMessage = mensaje;
    this.toastColor = color;
    this.toastIcon = icono;
    this.isToastOpen = true;
  }

  setOpenToast(isOpen: boolean) {
    this.isToastOpen = isOpen;
  }
}
