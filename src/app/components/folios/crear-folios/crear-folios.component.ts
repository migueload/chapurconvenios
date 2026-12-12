import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ConvenioResponse } from '../../../modelos/convenio.interface';
import { ConveniosService } from '../../../services/convenios.service';
import { FoliosService } from '../../../services/folios.service';
import { GenerarFoliosAutomaticoPayload } from '../../../modelos/folios.interface';

export type TipoGeneracionFolio = 'automatica' | 'nomina';

@Component({
  selector: 'app-crear-folios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './crear-folios.component.html',
  styleUrl: './crear-folios.component.scss'
})
export class CrearFoliosComponent implements OnInit {
  private readonly convenioService = inject(ConveniosService);
  private readonly foliosService = inject(FoliosService);
  private readonly http = inject(HttpClient);

  private readonly extensionesPermitidas = ['.xlsx', '.xls', '.csv'];
  private readonly rutaPlantillaNomina = '/resource/nomina.xlsx';
  private readonly nombrePlantillaDescarga = 'nomina.xlsx';

  // Constante de longitud del prefijo (actualmente 3; ajustable a 4 cuando aplique)
  protected readonly longitudPrefijo = 3;
  private readonly regexSoloLetras = /^[A-Za-z]*$/;
  private readonly regexPrefijoValido = new RegExp(`^[A-Za-z]{${this.longitudPrefijo}}$`);

  readonly tipoGeneracion = signal<TipoGeneracionFolio>('automatica');

  readonly convenios = signal<ConvenioResponse[]>([]);
  readonly cargandoConvenios = signal<boolean>(false);

  readonly idConvenio = signal<number | null>(null);
  readonly prefijo = signal<string>('');
  readonly cantidad = signal<number | null>(null);
  readonly fechaVigencia = signal<string>('');
  readonly archivoNomina = signal<File | null>(null);
  readonly arrastrandoArchivo = signal<boolean>(false);
  readonly descargandoPlantilla = signal<boolean>(false);

  readonly errorIdConvenio = signal<boolean>(false);
  readonly errorPrefijo = signal<boolean>(false);
  readonly mensajeErrorPrefijo = signal<string>(
    `El prefijo debe contener exactamente ${this.longitudPrefijo} letras.`
  );
  readonly errorCantidad = signal<boolean>(false);
  readonly errorArchivo = signal<boolean>(false);
  readonly errorApi = signal<string>('');

  readonly ejecutando = signal<boolean>(false);
  readonly mensajeExito = signal<string>('');

  ngOnInit(): void {
    this.cargarConvenios();
  }

  private cargarConvenios(): void {
    this.cargandoConvenios.set(true);
    this.convenioService.consultarConvenios().subscribe({
      next: (data) => {
        this.convenios.set(data ?? []);
        this.cargandoConvenios.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.convenios.set([]);
        this.cargandoConvenios.set(false);
        this.errorApi.set(this.extraerMensajeError(err));
      }
    });
  }

  onTipoGeneracionChange(tipo: TipoGeneracionFolio): void {
    this.tipoGeneracion.set(tipo);
    this.errorApi.set('');
    if (tipo === 'nomina') {
      this.cantidad.set(null);
      this.errorCantidad.set(false);
    } else {
      this.errorArchivo.set(false);
      this.archivoNomina.set(null);
    }
  }

  onPrefijoChange(valor: string): void {
    // Filtra cualquier carácter que no sea letra y limita a la longitud configurada
    const soloLetras = (valor ?? '')
      .replace(/[^A-Za-z]/g, '')
      .toUpperCase()
      .slice(0, this.longitudPrefijo);

    this.prefijo.set(soloLetras);
    this.errorPrefijo.set(false);
  }

  onArchivoSeleccionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files.length > 0 ? input.files[0] : null;
    this.asignarArchivo(file);
    input.value = '';
  }

  onDragOverArchivo(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastrandoArchivo.set(true);
  }

  onDragLeaveArchivo(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastrandoArchivo.set(false);
  }

  onDropArchivo(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.arrastrandoArchivo.set(false);
    const file =
      event.dataTransfer?.files && event.dataTransfer.files.length > 0
        ? event.dataTransfer.files[0]
        : null;
    this.asignarArchivo(file);
  }

  quitarArchivoNomina(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.archivoNomina.set(null);
    this.errorArchivo.set(false);
  }

  descargarPlantillaNomina(): void {
    if (this.descargandoPlantilla()) return;
    this.descargandoPlantilla.set(true);
    this.errorApi.set('');

    this.http.get(this.rutaPlantillaNomina, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.nombrePlantillaDescarga;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this.descargandoPlantilla.set(false);
      },
      error: () => {
        this.descargandoPlantilla.set(false);
        this.errorApi.set(
          'No se pudo descargar la plantilla nomina.xlsx desde /resource/nomina.xlsx. Verifica que el archivo exista en public/resource/nomina.xlsx.'
        );
      }
    });
  }

  private asignarArchivo(file: File | null): void {
    this.errorApi.set('');
    if (!file) {
      this.archivoNomina.set(null);
      return;
    }

    const nombreLower = file.name.toLowerCase();
    const esValido = this.extensionesPermitidas.some((ext) => nombreLower.endsWith(ext));

    if (!esValido) {
      this.archivoNomina.set(null);
      this.errorArchivo.set(true);
      this.errorApi.set('Selecciona un archivo válido con extensión .xlsx, .xls o .csv.');
      return;
    }

    this.archivoNomina.set(file);
    this.errorArchivo.set(false);
  }

  onEjecutar(): void {
    const esModoNomina = this.tipoGeneracion() === 'nomina';
    const idSeleccionado = this.idConvenio();
    const idValido = idSeleccionado !== null && idSeleccionado > 0;
    const prefijoLimpio = this.prefijo().trim();
    const prefijoValido =
      prefijoLimpio.length === this.longitudPrefijo &&
      this.regexPrefijoValido.test(prefijoLimpio) &&
      this.regexSoloLetras.test(prefijoLimpio);
    const requiereCantidad = !esModoNomina;
    const cantidadValor = this.cantidad();
    const cantidadValida =
      !requiereCantidad || (cantidadValor !== null && cantidadValor > 0);
    const archivo = this.archivoNomina();
    const archivoValido = !esModoNomina || archivo !== null;

    this.errorIdConvenio.set(!idValido);
    this.errorPrefijo.set(!prefijoValido);
    if (!prefijoValido) {
      this.mensajeErrorPrefijo.set(
        prefijoLimpio.length === 0
          ? `Por favor, ingresa un prefijo de ${this.longitudPrefijo} letras.`
          : `El prefijo debe tener exactamente ${this.longitudPrefijo} letras (sin números ni símbolos).`
      );
    }
    this.errorCantidad.set(!cantidadValida);
    this.errorArchivo.set(!archivoValido);
    this.errorApi.set('');
    this.mensajeExito.set('');

    if (!idValido || !prefijoValido || !cantidadValida || !archivoValido) {
      return;
    }

    this.ejecutando.set(true);

    if (!esModoNomina) {
      const payload: GenerarFoliosAutomaticoPayload = {
        idConvenio: idSeleccionado,
        prefijo: prefijoLimpio,
        cantidad: cantidadValor !== null ? Number(cantidadValor) : null,
        vigencia: this.fechaVigencia() || ''
      };

      this.foliosService.generarFoliosAutomatico(payload).subscribe({
        next: () => {
          this.ejecutando.set(false);
          this.mensajeExito.set(
            `Se generaron ${payload.cantidad} folios automáticamente con prefijo "${payload.prefijo}" para el convenio ID ${payload.idConvenio}.`
          );
        },
        error: (err: HttpErrorResponse) => {
          this.ejecutando.set(false);
          this.errorApi.set(this.extraerMensajeError(err));
        }
      });
    } else {
      this.foliosService
        .generarFoliosNomina({
          idConvenio: idSeleccionado,
          prefijo: prefijoLimpio,
          cantidad: null,
          vigencia: this.fechaVigencia() || '',
          archivo: archivo!
        })
        .subscribe({
          next: () => {
            this.ejecutando.set(false);
            this.mensajeExito.set(
              `Se procesó el archivo "${archivo!.name}" para generar folios por nómina en el convenio ID ${idSeleccionado}.`
            );
          },
          error: (err: HttpErrorResponse) => {
            this.ejecutando.set(false);
            this.errorApi.set(this.extraerMensajeError(err));
          }
        });
    }
  }

  limpiarFormulario(): void {
    this.idConvenio.set(null);
    this.prefijo.set('');
    this.cantidad.set(null);
    this.fechaVigencia.set('');
    this.archivoNomina.set(null);
    this.arrastrandoArchivo.set(false);

    this.errorIdConvenio.set(false);
    this.errorPrefijo.set(false);
    this.errorCantidad.set(false);
    this.errorArchivo.set(false);
    this.errorApi.set('');
    this.mensajeExito.set('');
  }

  cerrarAlerta(): void {
    this.mensajeExito.set('');
    this.errorApi.set('');
  }

  private extraerMensajeError(err: HttpErrorResponse): string {
    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      return err.error;
    }
    if (err.error && typeof err.error === 'object' && 'message' in err.error) {
      const msg = (err.error as { message?: unknown }).message;
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg;
      }
    }
    return 'No fue posible completar la operación. Intenta nuevamente.';
  }

  onPrefijoKeyDown(event: KeyboardEvent): void {
    // Permite teclas de control/navegación y atajos (Ctrl/Cmd + A, C, V, X)
    const teclasPermitidas = [
      'Backspace',
      'Delete',
      'Tab',
      'Escape',
      'Enter',
      'ArrowLeft',
      'ArrowRight',
      'Home',
      'End',
    ];
    if (
      teclasPermitidas.includes(event.key) ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }

    // Bloquea cualquier tecla que no sea una letra (incluye números y símbolos)
    if (!/^[A-Za-z]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onPrefijoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const limpio = (input.value ?? '')
      .replace(/[^A-Za-z]/g, '')
      .toUpperCase()
      .slice(0, this.longitudPrefijo);

    input.value = limpio;
    this.prefijo.set(limpio);
    this.errorPrefijo.set(false);
  }

  
}