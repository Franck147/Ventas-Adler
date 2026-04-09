import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

/** Respuesta estándar del backend envuelta por el RespuestaInterceptor */
export interface RespuestaApi<T> {
  exitoso: boolean;
  datos: T;
  timestamp: string;
}

/**
 * Servicio base HTTP. Desenvuelve automáticamente el wrapper { exitoso, datos }
 * que agrega el RespuestaInterceptor del backend.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  get<T>(ruta: string, params?: Record<string, any>): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== null && v !== undefined && v !== '') {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return this.http
      .get<RespuestaApi<T>>(`${this.base}/${ruta}`, { params: httpParams })
      .pipe(map((r) => r.datos));
  }

  post<T>(ruta: string, cuerpo: any): Observable<T> {
    return this.http
      .post<RespuestaApi<T>>(`${this.base}/${ruta}`, cuerpo)
      .pipe(map((r) => r.datos));
  }

  put<T>(ruta: string, cuerpo: any): Observable<T> {
    return this.http
      .put<RespuestaApi<T>>(`${this.base}/${ruta}`, cuerpo)
      .pipe(map((r) => r.datos));
  }

  patch<T>(ruta: string, cuerpo: any): Observable<T> {
    return this.http
      .patch<RespuestaApi<T>>(`${this.base}/${ruta}`, cuerpo)
      .pipe(map((r) => r.datos));
  }

  delete<T>(ruta: string): Observable<T> {
    return this.http
      .delete<RespuestaApi<T>>(`${this.base}/${ruta}`)
      .pipe(map((r) => r.datos));
  }
}
