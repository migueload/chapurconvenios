import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, concatMap, from, map, of, throwError, toArray } from 'rxjs';
import { env } from '../enviroments/env';

export interface VincularOfertaPayload {
  idOferta: number;
}

export interface VincularOfertaResponse {
  mensaje?: string;
  message?: string;
  idConvenio?: number;
  idOferta?: number;
  [key: string]: unknown;
}

export interface ResultadoVinculacionOferta {
  idOferta: number;
  exito: boolean;
  mensaje: string;
  respuesta?: VincularOfertaResponse | unknown;
}

@Injectable({
  providedIn: 'root'
})
export class VincularOfertasService {
  private readonly http = inject(HttpClient);

  private readonly jsonHeaders = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  /**
   * Vincula una oferta individual a un convenio existente.
   * Endpoint: POST /api/promociones/v1/convenios/{idConvenio}/ofertas
   */
  vincularOferta(
    idConvenio: number | string,
    idOferta: number | string
  ): Observable<VincularOfertaResponse | unknown> {
    const convenioId = this.normalizarIdNumerico(idConvenio);
    if (convenioId === null) {
      return throwError(() => new Error('El ID del convenio debe ser un número entero positivo.'));
    }

    const ofertaId = this.normalizarIdNumerico(idOferta);
    if (ofertaId === null) {
      return throwError(() => new Error('El ID de la oferta debe ser un número entero positivo.'));
    }

    const payload: VincularOfertaPayload = { idOferta: ofertaId };
    const url = `${env.apiConvenio}/${encodeURIComponent(String(convenioId))}/ofertas`;

    return this.http.post<VincularOfertaResponse | unknown>(url, payload, {
      headers: this.jsonHeaders
    });
  }

  /**
   * Vincula secuencialmente múltiples ofertas a un convenio, reportando el resultado individual de cada una.
   */
  vincularOfertas(
    idConvenio: number | string,
    idsOferta: Array<number | string>
  ): Observable<ResultadoVinculacionOferta[]> {
    const convenioId = this.normalizarIdNumerico(idConvenio);
    if (convenioId === null) {
      return throwError(() => new Error('El ID del convenio debe ser un número entero positivo.'));
    }

    const ofertasValidas = idsOferta
      .map((id) => this.normalizarIdNumerico(id))
      .filter((id): id is number => id !== null);

    if (ofertasValidas.length === 0) {
      return throwError(() => new Error('Debes proporcionar al menos un ID de oferta válido.'));
    }

    return from(ofertasValidas).pipe(
      concatMap((idOferta) =>
        this.vincularOferta(convenioId, idOferta).pipe(
          map((respuesta): ResultadoVinculacionOferta => ({
            idOferta,
            exito: true,
            mensaje: this.extraerMensajeExito(respuesta, idOferta),
            respuesta
          })),
          catchError((err: HttpErrorResponse | Error) =>
            of<ResultadoVinculacionOferta>({
              idOferta,
              exito: false,
              mensaje: this.extraerMensajeError(err)
            })
          )
        )
      ),
      toArray()
    );
  }

  private normalizarIdNumerico(valor: number | string | null | undefined): number | null {
    const texto = String(valor ?? '').trim();
    if (!/^\d+$/.test(texto)) {
      return null;
    }
    const numero = Number(texto);
    return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
  }

  private extraerMensajeExito(respuesta: unknown, idOferta: number): string {
    if (respuesta && typeof respuesta === 'object') {
      const obj = respuesta as Record<string, unknown>;
      const msg = obj['mensaje'] ?? obj['message'];
      if (typeof msg === 'string' && msg.trim().length > 0) {
        return msg.trim();
      }
    }
    return `Oferta ${idOferta} vinculada correctamente.`;
  }

  private extraerMensajeError(err: HttpErrorResponse | Error): string {
    if (err instanceof HttpErrorResponse) {
      if (typeof err.error === 'string' && err.error.trim().length > 0) {
        return err.error.trim();
      }
      if (err.error && typeof err.error === 'object') {
        const obj = err.error as Record<string, unknown>;
        const msg = obj['message'] ?? obj['mensaje'] ?? obj['error'];
        if (typeof msg === 'string' && msg.trim().length > 0) {
          return msg.trim();
        }
      }
      if (err.status === 0) {
        return 'No se pudo conectar con el servidor de promociones.';
      }
      return `Error ${err.status || ''} al vincular la oferta.`.trim();
    }

    return err.message || 'No fue posible vincular la oferta.';
  }
}
