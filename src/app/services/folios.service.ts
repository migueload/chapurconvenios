import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { env } from '../enviroments/env';
import { FoliosResponse, BuscarFolioResponse, CrearFoliosRequest, GenerarFoliosAutomaticoPayload, GenerarFoliosNominaPayload } from '../modelos/folios.interface';



@Injectable({
  providedIn: 'root'
})
export class FoliosService {
  private readonly http = inject(HttpClient);

  private readonly jsonHeaders = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  crearFolios(data: CrearFoliosRequest): Observable<FoliosResponse | FoliosResponse[] | unknown> {
    return this.http.post(env.apiFolios, data, { headers: this.jsonHeaders });
  }

  generarFoliosAutomatico(
    data: GenerarFoliosAutomaticoPayload
  ): Observable<FoliosResponse | FoliosResponse[] | unknown> {
    return this.crearFolios(data);
  }

  /**
   * Genera folios a partir de un archivo Excel con IDs de nómina.
   * Ajusta la ruta (ej. `${env.apiFolios}/nomina`) y los nombres en FormData según tu backend.
   */
  generarFoliosNomina(
    data: GenerarFoliosNominaPayload
  ): Observable<FoliosResponse | FoliosResponse[] | unknown> {
    const formData = new FormData();
    formData.append('archivo', data.archivo, data.archivo.name);

    if (data.idConvenio !== null && data.idConvenio !== undefined) {
      formData.append('idConvenio', String(data.idConvenio));
    }
    if (data.prefijo) {
      formData.append('prefijo', data.prefijo);
    }
    if (data.vigencia) {
      formData.append('vigencia', data.vigencia);
    }
    if (data.cantidad !== null && data.cantidad !== undefined) {
      formData.append('cantidad', String(data.cantidad));
    }

    return this.http.post(`${env.apiFolios}/nomina`, formData);
  }

  consultarFolios(id: number | string): Observable<FoliosResponse[]> {
    const valorId = String(id ?? '').trim();
    if (!valorId) {
      return throwError(() => new Error('El ID para consultar/exportar folios es obligatorio.'));
    }
    return this.http.get<FoliosResponse[]>(`${env.apiFolios}/exportar/${encodeURIComponent(valorId)}`);
  }

  buscarFolio(folio: string): Observable<BuscarFolioResponse[]> {
    const codigo = (folio ?? '').trim();
    if (!codigo) {
      return throwError(() => new Error('El código de folio es obligatorio para buscar.'));
    }
    const params = new HttpParams().set('folio', codigo);
    return this.http.get<BuscarFolioResponse[]>(env.apiFolios, { params });
  }
}