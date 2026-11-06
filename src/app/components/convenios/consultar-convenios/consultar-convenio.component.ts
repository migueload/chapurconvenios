import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { ConveniosService } from '../../../services/convenios.service';
import { ConvenioResponse } from '../../../modelos/convenio.interface';

@Component({
  selector: 'app-consultar-convenio',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './consultar-convenio.component.html',
  styleUrl: './consultar-convenio.component.scss'
})
export class ConsultarConvenioComponent implements OnInit {
  private conveniosService = inject(ConveniosService);

  // Signals de estado tipadas con ConvenioResponse
  readonly convenios = signal<ConvenioResponse[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly folioFiltro = signal<string>('');
  readonly nombreFiltro = signal<string>('');

  ngOnInit(): void {
    this.obtenerConvenios();
  }

  obtenerConvenios(): void {
    this.isLoading.set(true);

    this.conveniosService.consultarConvenios()
      .pipe(
        catchError((error) => {
          console.error('Error al consultar convenios:', error);
          this.isLoading.set(false);
          return of<ConvenioResponse[]>([]); 
        })
      )
      .subscribe((data: ConvenioResponse[]) => {
        this.convenios.set(data);
        this.isLoading.set(false);
      });
  }

  // Signal computada que aplica los filtros
  readonly conveniosFiltrados = computed(() => {
    const folio = this.folioFiltro().toLowerCase().trim();
    const nombre = this.nombreFiltro().toLowerCase().trim();

    return this.convenios().filter(c => {
      // c.id es number, por lo que se convierte a String para la búsqueda parcial
      const coincideFolio = !folio || String(c.id).toLowerCase().includes(folio);
      const coincideNombre = !nombre || c.nombre?.toLowerCase().includes(nombre);
      return coincideFolio && coincideNombre;
    });
  });

  limpiarFiltros(): void {
    this.folioFiltro.set('');
    this.nombreFiltro.set('');
  }
}