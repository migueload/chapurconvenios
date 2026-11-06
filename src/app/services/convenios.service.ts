import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { env } from '../enviroments/env';
import { ConvenioResponse } from '../modelos/convenio.interface';


@Injectable({
  providedIn: 'root'
})
export class ConveniosService {

   constructor(private http: HttpClient) { }

   consultarConvenios(): Observable<ConvenioResponse[]> {
    return this.http.get<ConvenioResponse[]>(env.apiConvenio+'/todos');
  }

   crearConvenio(data: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post(env.apiConvenio, data, { headers });
  }

  crearFolios(data: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return this.http.post(env.apiFolios, data, { headers });
  }

  
}
