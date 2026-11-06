import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { env } from '../enviroments/env';
import { OfertaConvenio } from '../modelos/folios.interface';

@Injectable({
  providedIn: 'root'
})
export class OfertasService {
  private readonly http = inject(HttpClient);

  /**
   * Consulta los datos más relevantes de una oferta por su identificador único (IDOFERTA).
   * Endpoint: /api/promociones/v1/ofertas/{id}
   * @param id Identificador numérico de la oferta
   */
  consultarOfertaPorId(id: number | string): Observable<OfertaConvenio> {
    return this.http.get<OfertaConvenio>(`${env.apiOfertas}/${id}`);
  }
}
