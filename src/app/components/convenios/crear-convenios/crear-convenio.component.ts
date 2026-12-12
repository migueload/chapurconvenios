import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConveniosService, CrearConvenioPayload } from '../../../services/convenios.service'; // ajusta la ruta
import { env } from '../../../enviroments/env';

@Component({
  selector: 'app-crear-convenio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './crear-convenio.component.html',
  styleUrl: './crear-convenio.component.scss'
})
export class CrearConvenioComponent {
  private readonly conveniosService = inject(ConveniosService);

  // Form Signals
  readonly nombreConvenio = signal<string>('');
  readonly descripcion = signal<string>('');
  readonly fechaInicio = signal<string>('');
  readonly fechaVigencia = signal<string>('');

  // UI Control Signals
  readonly errorNombre = signal<boolean>(false);
  readonly errorApi = signal<string>('');
  readonly cargando = signal<boolean>(false);
  readonly mensajeExito = signal<string>('');

  onEjecutar(): void {
    const nombre = this.nombreConvenio().trim();

    if (!nombre) {
      this.errorNombre.set(true);
      this.mensajeExito.set('');
      this.errorApi.set('');
      return;
    }

    this.errorNombre.set(false);
    this.errorApi.set('');
    this.mensajeExito.set('');
    this.cargando.set(true);

    const payload: CrearConvenioPayload = {
      nombre,
      descripcion: this.descripcion().trim() || null,
      idUsuarioAlta: env.id_usuario, // Asegúrate de tener el ID del usuario disponible en tu entorno
      fechaInicio: this.fechaInicio() || null,
      fechaFin: this.fechaVigencia() || null
    };

    this.conveniosService.crearConvenio(payload).subscribe({
      next: (resp) => {
        this.cargando.set(false);
        const nombreCreado = resp?.nombre ?? nombre;
        this.mensajeExito.set(`El convenio "${nombreCreado}" se creó de manera exitosa`);
      },
      error: (err) => {
        this.cargando.set(false);
        this.errorApi.set(
          err?.error?.message ?? 'No fue posible registrar el convenio. Intenta nuevamente.'
        );
      }
    });
  }

  limpiarFormulario(): void {
    this.nombreConvenio.set('');
    this.descripcion.set('');
    this.fechaInicio.set('');
    this.fechaVigencia.set('');
    this.errorNombre.set(false);
    this.errorApi.set('');
    this.mensajeExito.set('');
  }

  cerrarAlerta(): void {
    this.mensajeExito.set('');
    this.errorApi.set('');
  }
}