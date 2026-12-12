import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FoliosService } from '../../../services/folios.service';
import { FoliosResponse } from '../../../modelos/folios.interface';
// Ajusta la ruta e interfaz según tu proyecto:
import { ConveniosService } from '../../../services/convenios.service';
import { DatosConvenio } from '../../../modelos/folios.interface';

@Component({
  selector: 'app-exportar-folios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './exportar-folios.component.html',
  styleUrl: './exportar-folios.component.scss',
})
export class ExportarFoliosComponent implements OnInit {
  private readonly foliosService = inject(FoliosService);
  private readonly conveniosService = inject(ConveniosService);

  // Catálogo de convenios y selección interna por ID
  protected readonly convenios = signal<DatosConvenio[]>([]);
  protected readonly isLoadingConvenios = signal<boolean>(false);
  protected readonly convenioIdSeleccionado = signal<number | string | ''>('');

  // Estados de búsqueda y resultados
  protected readonly folios = signal<FoliosResponse[]>([]);
  protected readonly isLoading = signal<boolean>(false);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly errorInput = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  // Filtro secundario sobre los resultados obtenidos
  protected readonly filtroTexto = signal<string>('');
  protected readonly copiado = signal<boolean>(false);

  ngOnInit(): void {
    this.cargarConvenios();
  }

  private cargarConvenios(): void {
    this.isLoadingConvenios.set(true);
    // Ajusta el método según tu ConveniosService (ej. listarConvenios / obtenerConvenios / getAll)
    this.conveniosService.consultarConvenios().subscribe({
      next: (data) => {
        const lista = Array.isArray(data) ? data : [];
        this.convenios.set(lista);
        this.isLoadingConvenios.set(false);
      },
      error: (err) => {
        console.error('Error al cargar convenios:', err);
        this.convenios.set([]);
        this.isLoadingConvenios.set(false);
        this.errorMessage.set('No se pudieron cargar los convenios disponibles.');
      },
    });
  }

  protected getFolioCodigo(f: FoliosResponse): string {
    return f.FOLIO ?? f.folio ?? '';
  }

  protected getFechaRegistro(f: FoliosResponse): string | number | null | undefined {
    return f.FECHA_REGISTRO ?? f.fechaRegistro;
  }

  protected getFechaInicio(f: FoliosResponse): string | number | null | undefined {
    return f.FECHA_INICIO ?? f.fechaInicio;
  }

  protected getFechaFin(f: FoliosResponse): string | number | null | undefined {
    return f.FECHA_FIN ?? f.fechaFin;
  }

  protected getEstatus(f: FoliosResponse): string {
    return (f.ESTATUS ?? f.estatus ?? f.status ?? '').trim();
  }

  protected getConvenioId(f: FoliosResponse): string {
    const val = f.CONVENIO_ID ?? f.id;
    return val !== null && val !== undefined ? String(val) : '';
  }

  protected readonly foliosFiltrados = computed(() => {
    const term = this.filtroTexto().toLowerCase().trim();
    const list = this.folios();
    if (!term) return list;

    return list.filter((f) => {
      const matchFolio = this.getFolioCodigo(f).toLowerCase().includes(term);
      const matchConvenio = this.getConvenioId(f).toLowerCase().includes(term);
      const matchEstatus = this.getEstatus(f).toLowerCase().includes(term);
      const matchCliente = f.idCliente ? String(f.idCliente).toLowerCase().includes(term) : false;
      return matchFolio || matchConvenio || matchEstatus || matchCliente;
    });
  });

  protected readonly totalCount = computed(() => this.folios().length);
  protected readonly activosCount = computed(
    () => this.folios().filter((f) => this.getEstatus(f).toUpperCase() === 'ACTIVO').length
  );

  /**
   * Ejecuta la consulta enviando internamente el ID del convenio seleccionado
   */
  protected onConsultar(): void {
    const id = String(this.convenioIdSeleccionado() ?? '').trim();
    if (!id) {
      this.errorInput.set(true);
      return;
    }

    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.isLoading.set(true);
    this.hasSearched.set(true);

    this.foliosService.consultarFolios(id).subscribe({
      next: (data) => {
        const result = Array.isArray(data) ? data : data ? [data] : [];
        this.folios.set(result);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al consultar folios:', err);
        const mensaje =
          err?.error?.message ||
          err?.message ||
          `No se pudo obtener información para el convenio seleccionado (ID "${id}").`;
        this.errorMessage.set(mensaje);
        this.folios.set([]);
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Limpia la selección y los resultados
   */
  protected onLimpiar(): void {
    this.convenioIdSeleccionado.set('');
    this.folios.set([]);
    this.hasSearched.set(false);
    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.filtroTexto.set('');
  }

  /**
   * Descarga la tabla actual de folios en formato CSV compatible con Excel
   */
  protected exportarCSV(): void {
    const lista = this.foliosFiltrados();
    if (!lista || lista.length === 0) return;

    const encabezados = [
      'FOLIO',
      'FECHA_REGISTRO',
      'FECHA_INICIO',
      'FECHA_FIN',
      'CONVENIO_ID',
      'ESTATUS',
    ];

    const filas = lista.map((f) => [
      `"${this.getFolioCodigo(f)}"`,
      `"${this.getFechaRegistro(f) ?? ''}"`,
      `"${this.getFechaInicio(f) ?? ''}"`,
      `"${this.getFechaFin(f) ?? ''}"`,
      `"${this.getConvenioId(f)}"`,
      `"${this.getEstatus(f)}"`,
    ]);

    const csvContent =
      '\uFEFF' + [encabezados.join(','), ...filas.map((e) => e.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `folios_exportados_${this.convenioIdSeleccionado() || 'consulta'}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Copia el resumen de folios al portapapeles
   */
  protected copiarAlPortapapeles(): void {
    const lista = this.foliosFiltrados();
    if (!lista || lista.length === 0) return;

    const texto = lista
      .map(
        (f) =>
          `Folio: ${this.getFolioCodigo(f)} | Convenio: ${this.getConvenioId(f) || 'N/A'} | Registro: ${this.getFechaRegistro(f) ?? '-'} | Vigencia: ${this.getFechaInicio(f) ?? '-'} a ${this.getFechaFin(f) ?? '-'} | Estatus: ${this.getEstatus(f) || 'N/A'}`
      )
      .join('\n');

    navigator.clipboard.writeText(texto).then(() => {
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2000);
    });
  }
}