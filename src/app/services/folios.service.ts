import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { env } from '../enviroments/env';
import { FoliosResponse, BuscarFolioResponse } from '../modelos/folios.interface';

@Injectable({
  providedIn: 'root'
})
export class FoliosService {
  private readonly http = inject(HttpClient);

  /**
   * Consulta los folios para exportación por ID.
   * Endpoint: /api/promociones/v1/folios/exportar/{id}
   * @param id Identificador numérico o alfanumérico para la consulta
   */
  consultarFolios(id: number | string): Observable<FoliosResponse[]> {
    return this.http.get<FoliosResponse[]>(`${env.apiFolios}/exportar/${id}`);
  }

  /**
   * Alias de consulta / exportación de folios
   */
  exportarFolios(id: number | string): Observable<FoliosResponse[]> {
    return this.consultarFolios(id);
  }

  /**
   * Busca información detallada de un folio por código de folio.
   * Endpoint: /api/promociones/v1/folios?folio={folio}
   * @param folio Código del folio a buscar (ej. FYA269941)
   */
  buscarFolio(folio: string): Observable<BuscarFolioResponse[]> {
    const params = new HttpParams().set('folio', folio.trim());
    return this.http.get<BuscarFolioResponse[]>(env.apiFolios, { params });
  }

  /**
   * Alias de búsqueda por código de folio
   */
  buscarFolioPorCodigo(folio: string): Observable<BuscarFolioResponse[]> {
    return this.buscarFolio(folio);
  }
}
