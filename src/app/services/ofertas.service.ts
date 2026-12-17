import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { env } from '../enviroments/env';
import { OfertaConvenio } from '../modelos/folios.interface';
import { OfertaConvenioDetalle } from '../modelos/ofertas.interface';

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

  /**
   * Consulta las ofertas detalladas vinculadas a un convenio.
   * Endpoint: GET /api/promociones/v1/convenios/{idConvenio}/obtenerOfertas
   * @param idConvenio Identificador numérico del convenio
   */
  obtenerOfertasPorConvenio(idConvenio: number | string): Observable<OfertaConvenioDetalle[]> {
    const texto = String(idConvenio ?? '').trim();
    const numero = Number(texto);
    if (!/^\d+$/.test(texto) || !Number.isSafeInteger(numero) || numero <= 0) {
      return throwError(() => new Error('El ID del convenio debe ser un número entero positivo.'));
    }

    return this.http.get<OfertaConvenioDetalle[]>(
      `${env.apiConvenio}/${encodeURIComponent(String(numero))}/obtenerOfertas`
    );
  }
}
