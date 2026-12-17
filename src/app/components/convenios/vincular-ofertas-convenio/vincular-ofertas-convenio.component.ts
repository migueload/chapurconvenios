import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  computed,
  inject,
  signal
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ConveniosService } from '../../../services/convenios.service';
import { ConvenioResponse } from '../../../modelos/convenio.interface';
import {
  ResultadoVinculacionOferta,
  VincularOfertasService
} from '../../../services/vincularOfertas.service';

export interface OfertaItem {
  id: number;
  valor: string;
  error?: string | null;
  estado?: 'pendiente' | 'exito' | 'error';
  detalle?: string | null;
}

@Component({
  selector: 'app-vincular-ofertas-convenio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './vincular-ofertas-convenio.component.html',
  styleUrl: './vincular-ofertas-convenio.component.scss'
})
export class VincularOfertasConvenioComponent implements OnInit, OnChanges {
  private readonly conveniosService = inject(ConveniosService);
  private readonly vincularOfertasService = inject(VincularOfertasService);

  // Recibe idConvenio como Input opcional si proviene de un componente padre
  @Input() idConvenio?: string | number;

  @Output() pasoAnterior = new EventEmitter<void>();
  @Output() vinculacionCompletada = new EventEmitter<ResultadoVinculacionOferta[]>();

  private nextOfertaId = 2;

  // Catálogo de convenios
  readonly convenios = signal<ConvenioResponse[]>([]);
  readonly cargandoConvenios = signal<boolean>(false);
  readonly errorCargaConvenios = signal<string | null>(null);
  readonly convenioSeleccionadoId = signal<number | null>(null);
  readonly errorConvenio = signal<boolean>(false);

  readonly convenioSeleccionado = computed<ConvenioResponse | null>(() => {
    const id = this.convenioSeleccionadoId();
    if (id === null) {
      return null;
    }
    return this.convenios().find((c) => c.id === id) ?? null;
  });

  // Estado de ofertas y ejecución
  readonly ofertas = signal<OfertaItem[]>([{ id: 1, valor: '', estado: 'pendiente' }]);
  readonly cargando = signal<boolean>(false);
  readonly mensajeNotificacion = signal<string | null>(null);
  readonly tipoNotificacion = signal<'info' | 'success' | 'error'>('info');

  readonly resumenResultados = computed(() => {
    const items = this.ofertas();
    const exitosas = items.filter((item) => item.estado === 'exito').length;
    const fallidas = items.filter((item) => item.estado === 'error').length;
    return {
      exitosas,
      fallidas,
      ejecutado: exitosas > 0 || fallidas > 0
    };
  });

  ngOnInit(): void {
    this.aplicarIdConvenioInput();
    this.cargarConvenios();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['idConvenio']) {
      this.aplicarIdConvenioInput();
    }
  }

  cargarConvenios(): void {
    this.cargandoConvenios.set(true);
    this.errorCargaConvenios.set(null);

    this.conveniosService.consultarConvenios().subscribe({
      next: (data) => {
        this.convenios.set(data ?? []);
        this.cargandoConvenios.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.convenios.set([]);
        this.cargandoConvenios.set(false);
        this.errorCargaConvenios.set(this.extraerMensajeErrorHttp(err));
      }
    });
  }

  seleccionarConvenio(valor: number | string | null): void {
    const numero = valor !== null && valor !== undefined && String(valor).trim() !== ''
      ? Number(valor)
      : null;

    this.convenioSeleccionadoId.set(
      numero !== null && Number.isSafeInteger(numero) && numero > 0 ? numero : null
    );
    this.errorConvenio.set(false);
  }

  adicionarOferta(): void {
    const nuevoElemento: OfertaItem = {
      id: this.nextOfertaId++,
      valor: '',
      error: null,
      estado: 'pendiente',
      detalle: null
    };
    this.ofertas.update((lista) => [...lista, nuevoElemento]);
  }

  quitarOferta(index?: number): void {
    const items = this.ofertas();
    if (items.length <= 1) {
      this.mostrarNotificacion('Debe existir como mínimo una caja de ID Oferta.', 'info');
      return;
    }

    if (typeof index === 'number') {
      this.ofertas.update((lista) => lista.filter((_, i) => i !== index));
    } else {
      this.ofertas.update((lista) => lista.slice(0, -1));
    }
  }

  quitarOfertasVinculadas(): void {
    const pendientes = this.ofertas().filter((item) => item.estado !== 'exito');
    if (pendientes.length === 0) {
      this.ofertas.set([
        { id: this.nextOfertaId++, valor: '', error: null, estado: 'pendiente', detalle: null }
      ]);
      return;
    }
    this.ofertas.set(pendientes);
  }

  actualizarOferta(index: number, valor: string): void {
    const soloDigitos = (valor ?? '').replace(/\D/g, '');
    this.ofertas.update((lista) => {
      const nuevaLista = [...lista];
      nuevaLista[index] = {
        ...nuevaLista[index],
        valor: soloDigitos,
        error: null,
        estado: 'pendiente',
        detalle: null
      };
      return nuevaLista;
    });
  }

  onPegarOfertas(event: ClipboardEvent, index: number): void {
    const texto = event.clipboardData?.getData('text') ?? '';
    const tokens = texto
      .split(/[\s,;|\n\r\t]+/)
      .map((t) => t.trim())
      .filter((t) => /^\d+$/.test(t) && Number(t) > 0);

    if (tokens.length <= 1) {
      return;
    }

    event.preventDefault();

    this.ofertas.update((lista) => {
      const antes = lista.slice(0, index);
      const despues = lista.slice(index + 1);
      const nuevas: OfertaItem[] = tokens.map((token, offset) => ({
        id: offset === 0 ? lista[index].id : this.nextOfertaId++,
        valor: token,
        error: null,
        estado: 'pendiente',
        detalle: null
      }));
      return [...antes, ...nuevas, ...despues];
    });

    this.mostrarNotificacion(
      `Se cargaron ${tokens.length} ID(s) de oferta desde el portapapeles.`,
      'info'
    );
  }

  ejecutarVinculacion(): void {
    if (this.cargando()) {
      return;
    }

    this.cerrarNotificacion();
    const idConvenio = this.convenioSeleccionadoId();
    let formularioValido = true;

    if (idConvenio === null) {
      this.errorConvenio.set(true);
      formularioValido = false;
    } else {
      this.errorConvenio.set(false);
    }

    const conteoIds = new Map<string, number>();
    for (const item of this.ofertas()) {
      const limpio = item.valor.trim();
      if (limpio) {
        conteoIds.set(limpio, (conteoIds.get(limpio) ?? 0) + 1);
      }
    }

    const ofertasValidadas = this.ofertas().map((item): OfertaItem => {
      const limpio = item.valor.trim();
      if (!limpio) {
        formularioValido = false;
        return {
          ...item,
          error: 'Ingresa el ID de la oferta.',
          estado: 'pendiente',
          detalle: null
        };
      }

      const numero = Number(limpio);
      if (!/^\d+$/.test(limpio) || !Number.isSafeInteger(numero) || numero <= 0) {
        formularioValido = false;
        return {
          ...item,
          error: 'El ID debe ser un número entero positivo.',
          estado: 'pendiente',
          detalle: null
        };
      }

      if ((conteoIds.get(limpio) ?? 0) > 1) {
        formularioValido = false;
        return {
          ...item,
          error: 'Este ID de oferta está duplicado en la lista.',
          estado: 'pendiente',
          detalle: null
        };
      }

      return {
        ...item,
        valor: limpio,
        error: null,
        estado: 'pendiente',
        detalle: null
      };
    });

    this.ofertas.set(ofertasValidadas);

    if (!formularioValido || idConvenio === null) {
      this.mostrarNotificacion(
        'Revisa los campos marcados antes de ejecutar la vinculación.',
        'error'
      );
      return;
    }

    const idsOferta = ofertasValidadas.map((item) => Number(item.valor));
    this.cargando.set(true);

    this.vincularOfertasService.vincularOfertas(idConvenio, idsOferta).subscribe({
      next: (resultados) => {
        this.cargando.set(false);

        const mapaResultados = new Map<number, ResultadoVinculacionOferta>(
          resultados.map((res) => [res.idOferta, res])
        );

        this.ofertas.update((lista) =>
          lista.map((item) => {
            const res = mapaResultados.get(Number(item.valor));
            if (!res) {
              return item;
            }
            return {
              ...item,
              estado: res.exito ? 'exito' : 'error',
              detalle: res.mensaje,
              error: res.exito ? null : res.mensaje
            };
          })
        );

        const exitosas = resultados.filter((r) => r.exito).length;
        const total = resultados.length;
        const convenio = this.convenioSeleccionado();
        const etiquetaConvenio = convenio
          ? `[${convenio.id}] ${convenio.nombre}`
          : `#${idConvenio}`;

        if (exitosas === total) {
          this.mostrarNotificacion(
            `Se vincularon ${exitosas} oferta(s) correctamente al convenio ${etiquetaConvenio}.`,
            'success'
          );
        } else if (exitosas > 0) {
          this.mostrarNotificacion(
            `Se vincularon ${exitosas} de ${total} oferta(s) al convenio ${etiquetaConvenio}. Revisa las filas con error.`,
            'error'
          );
        } else {
          this.mostrarNotificacion(
            `No fue posible vincular las ofertas al convenio ${etiquetaConvenio}. Revisa el detalle de cada fila.`,
            'error'
          );
        }

        this.vinculacionCompletada.emit(resultados);
      },
      error: (err: Error) => {
        this.cargando.set(false);
        this.mostrarNotificacion(
          err.message || 'Ocurrió un error inesperado al vincular las ofertas.',
          'error'
        );
      }
    });
  }

  limpiarFormulario(): void {
    if (!this.idConvenio) {
      this.convenioSeleccionadoId.set(null);
    }
    this.errorConvenio.set(false);
    this.ofertas.set([
      { id: this.nextOfertaId++, valor: '', error: null, estado: 'pendiente', detalle: null }
    ]);
    this.cerrarNotificacion();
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

  private aplicarIdConvenioInput(): void {
    if (this.idConvenio === undefined || this.idConvenio === null || this.idConvenio === '') {
      return;
    }
    const numero = Number(this.idConvenio);
    if (Number.isSafeInteger(numero) && numero > 0) {
      this.convenioSeleccionadoId.set(numero);
      this.errorConvenio.set(false);
    }
  }

  private extraerMensajeErrorHttp(err: HttpErrorResponse): string {
    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      return err.error.trim();
    }
    if (err.error && typeof err.error === 'object' && 'message' in err.error) {
      const msg = (err.error as { message?: unknown }).message;
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg.trim();
      }
    }
    return 'No fue posible cargar la lista de convenios. Verifica la conexión con el servidor.';
  }
}
