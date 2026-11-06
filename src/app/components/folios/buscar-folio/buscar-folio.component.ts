import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FoliosService } from '../../../services/folios.service';
import { BuscarFolioResponse, OfertaConvenio } from '../../../modelos/folios.interface';

@Component({
  selector: 'app-buscar-folio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './buscar-folio.component.html',
  styleUrl: './buscar-folio.component.scss',
})
export class BuscarFolioComponent {
  private readonly foliosService = inject(FoliosService);

  // Estados del formulario y búsqueda
  protected readonly codigoFolio = signal<string>('FYA269941');
  protected readonly resultados = signal<BuscarFolioResponse[]>([]);
  protected readonly folioSeleccionado = signal<BuscarFolioResponse | null>(null);
  protected readonly isLoading = signal<boolean>(false);
  protected readonly hasSearched = signal<boolean>(false);
  protected readonly errorInput = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  // Filtro para ofertas en caso de listas extensas
  protected readonly filtroOfertas = signal<string>('');

  // Ofertas filtradas del folio actualmente seleccionado
  protected readonly ofertasFiltradas = computed<OfertaConvenio[]>(() => {
    const seleccionado = this.folioSeleccionado();
    const ofertas = seleccionado?.datosConvenio?.ofertas || [];
    const term = this.filtroOfertas().trim().toLowerCase();
    if (!term) return ofertas;

    return ofertas.filter(
      (o) =>
        String(o.idOferta).includes(term) ||
        (o.descripcion && o.descripcion.toLowerCase().includes(term)) ||
        (o.foliofer && o.foliofer.toLowerCase().includes(term))
    );
  });

  /**
   * Ejecuta la consulta de búsqueda de folio por código
   */
  protected onBuscar(): void {
    const codigo = this.codigoFolio().trim();
    if (!codigo) {
      this.errorInput.set(true);
      return;
    }

    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.isLoading.set(true);
    this.hasSearched.set(true);

    this.foliosService.buscarFolio(codigo).subscribe({
      next: (data) => {
        const list = Array.isArray(data) ? data : data ? [data] : [];
        this.resultados.set(list);
        // Si hay resultados, seleccionar el primero por defecto para mostrar su detalle
        this.folioSeleccionado.set(list.length > 0 ? list[0] : null);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al buscar folio:', err);
        const mensaje =
          err?.error?.message ||
          err?.message ||
          `No fue posible buscar el folio "${codigo}". Verifica que el servicio en el puerto 8087 se encuentre en ejecución.`;
        this.errorMessage.set(mensaje);
        this.resultados.set([]);
        this.folioSeleccionado.set(null);
        this.isLoading.set(false);
      }
    });
  }

  /**
   * Selecciona un folio de la lista para visualizar sus datos de convenio y ofertas
   */
  protected seleccionarFolio(item: BuscarFolioResponse): void {
    this.folioSeleccionado.set(item);
    this.filtroOfertas.set('');
  }

  /**
   * Limpia el formulario y los resultados
   */
  protected onLimpiar(): void {
    this.codigoFolio.set('');
    this.resultados.set([]);
    this.folioSeleccionado.set(null);
    this.hasSearched.set(false);
    this.errorInput.set(false);
    this.errorMessage.set(null);
    this.filtroOfertas.set('');
  }
}
