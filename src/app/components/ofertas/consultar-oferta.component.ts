import { Component, inject, OnInit, signal } from '@angular/core';
import { OfertasService } from '../../services/ofertas.service';
import { OfertaResponse } from '../../modelos/ofertas.interface';

@Component({
  imports: [],
  selector: 'app-ofertas.component',
  styleUrl: './consultar-oferta.component.scss',
  templateUrl: './consultar-oferta.component.html',
})
export class OfertasComponent implements OnInit{
    private ofertaService = inject(OfertasService);

    protected readonly resultados = signal<OfertaResponse[]>([]);
    protected readonly isLoading = signal<boolean>(false);
    protected readonly hasSearched = signal<boolean>(false);
    protected readonly errorInput = signal<boolean>(false);
    protected readonly errorMessage = signal<string | null>(null);
  
  ngOnInit(): void {
     //this.load();
  }

  load(): void{
    const codigo=67908;
     this.ofertaService.consultarOfertaPorId(codigo).subscribe({
      next: (data) => {
        const list = Array.isArray(data) ? data : data ? [data] : [];
        this.isLoading.set(false);
        //this.resultados.set(list);
        console.log("Result: "+ list);
      },
      error: (err: { error: { message: any; }; message: any; }) => {
        console.error('Error al buscar folio:', err);
        const mensaje =
          err?.error?.message ||
          err?.message ||
          `No fue posible buscar el folio "${codigo}". Verifica que el servicio en el puerto 8087 se encuentre en ejecución.`;
        this.errorMessage.set(mensaje);
        this.resultados.set([]);
        this.isLoading.set(false);
      }
    });
  }
}
