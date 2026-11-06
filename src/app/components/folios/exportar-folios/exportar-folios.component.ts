import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FoliosService } from '../../../services/folios.service';
import { FoliosResponse } from '../../../modelos/folios.interface';

@Component({
  selector: 'app-exportar-folios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './exportar-folios.component.html',
  styleUrl: './exportar-folios.component.scss',
})
export class ExportarFoliosComponent {
  private readonly foliosService = inject(FoliosService);

  // Estados de búsqueda
  protected readonly idFolio = signal<string>('1');
  protected readonly folios = signal<FoliosResponse[]>([]);
  protected readonly isLoading = signal<boolean>(false);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly errorInput = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  // Filtro secundario sobre los resultados obtenidos
  protected readonly filtroTexto = signal<string>('');
  protected readonly copiado = signal<boolean>(false);

  // Folios computados aplicando el filtro de texto
  protected readonly foliosFiltrados = computed(() => {
    const term = this.filtroTexto().toLowerCase().trim();
    const list = this.folios();
    if (!term) return list;

    return list.filter((f) => {
      const matchFolio = f.folio?.toLowerCase().includes(term);
      const matchId = String(f.id).includes(term);
      const matchEstatus = (f.estatus || f.status || '').toLowerCase().includes(term);
      const matchCliente = f.idCliente ? String(f.idCliente).toLowerCase().includes(term) : false;
      return matchFolio || matchId || matchEstatus || matchCliente;
    });
  });

  // Métricas rápidas
  protected readonly totalCount = computed(() => this.folios().length);
  protected readonly activosCount = computed(
    () => this.folios().filter((f) => (f.estatus || f.status)?.toUpperCase() === 'ACTIVO').length
  );

  /**
   * Ejecuta la consulta al servicio mspromociones
   */
  protected onConsultar(): void {
    const id = this.idFolio().trim();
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
          `No se pudo obtener información para el ID "${id}". Verifica que el servicio esté disponible en el puerto 8087.`;
        this.errorMessage.set(mensaje);
        this.folios.set([]);
        this.isLoading.set(false);
      },
    });
  }

  /**
   * Limpia el formulario y los resultados
   */
  protected onLimpiar(): void {
    this.idFolio.set('');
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

    const encabezados = ['FOLIO_CONVENIO_ID', 'FOLIO', 'FECHA_REGISTRO', 'FECHA_INICIO', 'FECHA_FIN', 'ESTATUS'];
    const filas = lista.map((f) => [
      f.id,
      `"${f.folio || ''}"`,
       `"${f.fechaRegistro || ''}"`,
      `"${f.fechaInicio || ''}"`,
      `"${f.fechaFin || ''}"`,
      `"${f.estatus || f.status || ''}"`,
     
    ]);

    const csvContent =
      '\uFEFF' + [encabezados.join(','), ...filas.map((e) => e.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `folios_exportados_${this.idFolio() || 'consulta'}_${new Date().toISOString().slice(0, 10)}.csv`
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
          `ID: ${f.id} | Folio: ${f.folio} | Registro: ${f.fechaRegistro} | Vigencia: ${f.fechaInicio} a ${f.fechaFin} | Estatus: ${f.estatus || f.status} | Cliente: ${f.idCliente ?? 'N/A'}`
      )
      .join('\n');

    navigator.clipboard.writeText(texto).then(() => {
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2000);
    });
  }
}
