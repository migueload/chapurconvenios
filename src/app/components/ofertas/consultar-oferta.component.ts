import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { OfertasService } from '../../services/ofertas.service';
import { ConveniosService } from '../../services/convenios.service';
import { OfertaConvenioDetalle } from '../../modelos/ofertas.interface';
import { ConvenioResponse } from '../../modelos/convenio.interface';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  selector: 'app-ofertas.component',
  styleUrl: './consultar-oferta.component.scss',
  templateUrl: './consultar-oferta.component.html',
})
export class OfertasComponent implements OnInit {
  private readonly ofertaService = inject(OfertasService);
  private readonly conveniosService = inject(ConveniosService);

  // Catálogo de convenios para selección rápida
  protected readonly convenios = signal<ConvenioResponse[]>([]);
  protected readonly isLoadingConvenios = signal<boolean>(false);
  protected readonly errorCargaConvenios = signal<string | null>(null);

  // Búsqueda por ID de convenio
  protected readonly idConvenioInput = signal<string>('');
  protected readonly lastSearchedConvenioId = signal<number | null>(null);

  // Resultados y estado de consulta
  protected readonly resultados = signal<OfertaConvenioDetalle[]>([]);
  protected readonly isLoading = signal<boolean>(false);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly errorInput = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  // Filtro y modo de visualización
  protected readonly filtroOfertas = signal<string>('');
  protected readonly vistaActual = signal<'tarjetas' | 'tabla'>('tarjetas');

  protected readonly convenioSeleccionado = computed<ConvenioResponse | null>(() => {
    const idNum = this.parsePositiveInt(this.idConvenioInput());
    if (idNum === null) {
      return null;
    }
    return this.convenios().find((c) => c.id === idNum) ?? null;
  });

  protected readonly convenioConsultado = computed<ConvenioResponse | null>(() => {
    const idNum = this.lastSearchedConvenioId();
    if (idNum === null) {
      return null;
    }
    return this.convenios().find((c) => c.id === idNum) ?? null;
  });

  protected readonly ofertasFiltradas = computed<OfertaConvenioDetalle[]>(() => {
    const lista = this.resultados();
    const term = this.filtroOfertas().trim().toLowerCase();
    if (!term) {
      return lista;
    }

    return lista.filter((oferta) => {
      const obs = this.formatearObservaciones(oferta.observacionesOferta).toLowerCase();
      return (
        String(oferta.idOferta).includes(term) ||
        String(oferta.id).includes(term) ||
        String(oferta.idConvenio).includes(term) ||
        (oferta.descripcionOferta?.toLowerCase().includes(term) ?? false) ||
        obs.includes(term)
      );
    });
  });

  protected readonly conObservacionesCount = computed<number>(
    () =>
      this.resultados().filter(
        (o) => this.formatearObservaciones(o.observacionesOferta).length > 0
      ).length
  );

  ngOnInit(): void {
    this.cargarConvenios();
  }

  protected cargarConvenios(): void {
    this.isLoadingConvenios.set(true);
    this.errorCargaConvenios.set(null);

    this.conveniosService.consultarConvenios().subscribe({
      next: (data) => {
        this.convenios.set(Array.isArray(data) ? data : []);
        this.isLoadingConvenios.set(false);
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error al cargar convenios:', err);
        this.convenios.set([]);
        this.isLoadingConvenios.set(false);
        this.errorCargaConvenios.set(
          this.extraerMensajeError(err, 'No fue posible cargar la lista de convenios.')
        );
      },
    });
  }

  protected onSeleccionarConvenio(valor: string | number | null): void {
    const limpio = valor !== null && valor !== undefined ? String(valor).trim() : '';
    this.idConvenioInput.set(limpio);
    this.errorInput.set(false);
  }

  protected onIdConvenioChange(valor: string): void {
    const soloDigitos = (valor ?? '').replace(/\D/g, '');
    this.idConvenioInput.set(soloDigitos);
    this.errorInput.set(false);
  }

  protected onBuscar(): void {
    const idConvenio = this.parsePositiveInt(this.idConvenioInput());
    if (idConvenio === null) {
      this.errorInput.set(true);
      return;
    }

    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.isLoading.set(true);
    this.hasSearched.set(true);
    this.lastSearchedConvenioId.set(idConvenio);
    this.filtroOfertas.set('');

    this.ofertaService.obtenerOfertasPorConvenio(idConvenio).subscribe({
      next: (data) => {
        const list = Array.isArray(data) ? data : data ? [data] : [];
        this.resultados.set(list);
        this.isLoading.set(false);
      },
      error: (err: HttpErrorResponse | Error) => {
        console.error('Error al consultar ofertas del convenio:', err);
        const mensaje = this.extraerMensajeError(
          err,
          `No fue posible consultar las ofertas del convenio "${idConvenio}". Verifica que el servicio en el puerto 8087 se encuentre en ejecución.`
        );
        this.errorMessage.set(mensaje);
        this.resultados.set([]);
        this.isLoading.set(false);
      },
    });
  }

  protected onLimpiar(): void {
    this.idConvenioInput.set('');
    this.lastSearchedConvenioId.set(null);
    this.resultados.set([]);
    this.hasSearched.set(false);
    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.filtroOfertas.set('');
  }

  protected formatearObservaciones(obs: string | null | undefined): string {
    if (!obs) {
      return '';
    }
    const limpio = obs.trim();
    if (limpio.length >= 2 && limpio.startsWith('"') && limpio.endsWith('"')) {
      return limpio.slice(1, -1).trim();
    }
    return limpio;
  }

  private parsePositiveInt(valor: string | number | null | undefined): number | null {
    const texto = String(valor ?? '').trim();
    if (!/^\d+$/.test(texto)) {
      return null;
    }
    const numero = Number(texto);
    return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
  }

  private extraerMensajeError(err: HttpErrorResponse | Error, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      if (typeof err.error === 'string' && err.error.trim().length > 0) {
        return err.error.trim();
      }
      if (err.error && typeof err.error === 'object') {
        const obj = err.error as Record<string, unknown>;
        const msg = obj['message'] ?? obj['mensaje'] ?? obj['error'];
        if (typeof msg === 'string' && msg.trim().length > 0) {
          return msg.trim();
        }
      }
      if (err.status === 0) {
        return fallback;
      }
      if (err.message) {
        return err.message;
      }
    } else if (err?.message) {
      return err.message;
    }
    return fallback;
  }
}
