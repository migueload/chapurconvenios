import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { env } from '../enviroments/env';
import { ConvenioResponse } from '../modelos/convenio.interface';

export interface CrearConvenioPayload {
  nombre: string;
  descripcion?: string | null;
  fechaInicio?: string | null;
  fechaFin?: string | null;
  idUsuarioAlta?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class ConveniosService {
  private readonly jsonHeaders = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) {}

  consultarConvenios(): Observable<ConvenioResponse[]> {
    return this.http.get<ConvenioResponse[]>(`${env.apiConvenio}/obtenerTodos`);
  }

  crearConvenio(data: CrearConvenioPayload): Observable<ConvenioResponse> {
    return this.http.post<ConvenioResponse>(env.apiConvenio, data, {
      headers: this.jsonHeaders
    });
  }
}