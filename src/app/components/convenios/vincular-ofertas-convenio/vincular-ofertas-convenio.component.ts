import { Component, inject, signal, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConveniosService } from '../../../services/convenios.service';
import { AuthService } from '../../../services/auth.service'; // Inyectamos AuthService para el token

export interface OfertaItem {
  id: number;
  valor: string;
}

@Component({
  selector: 'app-vincular-ofertas-convenio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './vincular-ofertas-convenio.component.html',
  styleUrl: './vincular-ofertas-convenio.component.scss'
})
export class VincularOfertasConvenioComponent {
  private readonly conveniosService = inject(ConveniosService);
  private readonly authService = inject(AuthService); // Inyección de autenticación

  // Recibimos el idConvenio como Input (opcional) si proviene del componente padre
  @Input() idConvenio?: string | number;
  
  @Output() pasoAnterior = new EventEmitter<void>();

  private nextOfertaId = 2;

  // Signals de estado
  readonly ofertas = signal<OfertaItem[]>([
    { id: 1, valor: '' }
  ]);
  readonly cargando = signal<boolean>(false);
  readonly mensajeNotificacion = signal<string | null>(null);
  readonly tipoNotificacion = signal<'info' | 'success' | 'error'>('info');

  adicionarOferta(): void {
    const nuevoElemento: OfertaItem = {
      id: this.nextOfertaId++,
      valor: ''
    };
    this.ofertas.update(lista => [...lista, nuevoElemento]);
    this.mostrarNotificacion(`Se adicionó la caja de Oferta #${this.ofertas().length}`, 'info');
  }

  quitarOferta(index?: number): void {
    const items = this.ofertas();
    if (items.length <= 1) {
      this.mostrarNotificacion('Debe existir como mínimo una caja de ID Oferta.', 'info');
      return;
    }

    if (typeof index === 'number') {
      this.ofertas.update(lista => lista.filter((_, i) => i !== index));
    } else {
      this.ofertas.update(lista => lista.slice(0, -1));
    }

    this.mostrarNotificacion(`Se quitó una caja de oferta. Quedan ${this.ofertas().length} caja(s).`, 'info');
  }

  actualizarOferta(index: number, valor: string): void {
    this.ofertas.update(lista => {
      const nuevaLista = [...lista];
      nuevaLista[index] = { ...nuevaLista[index], valor };
      return nuevaLista;
    });
  }



  onPasoAnterior(): void {
    this.pasoAnterior.emit();
  }

  mostrarNotificacion(mensaje: string, tipo: 'info' | 'success' | 'error'): void {
    this.mensajeNotificacion.set(mensaje);
    this.tipoNotificacion.set(tipo);
  }

  cerrarNotificacion(): void {
    this.mensajeNotificacion.set(null);
  }
}