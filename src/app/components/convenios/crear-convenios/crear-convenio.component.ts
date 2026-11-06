import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-crear-convenio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './crear-convenio.component.html',
  styleUrl: './crear-convenio.component.scss'
})
export class CrearConvenioComponent {
  private router = inject(Router);

  // Form Signals
  readonly nombreConvenio = signal<string>('');
  readonly descripcion = signal<string>('');
  readonly fechaInicio = signal<string>('');
  readonly fechaVigencia = signal<string>('');

  // UI Control Signals
  readonly errorNombre = signal<boolean>(false);
  readonly mensajeExito = signal<string>('');

  // Lógica principal de ejecución/alta
  onEjecutar(): void {
    const nombre = this.nombreConvenio().trim();

    if (!nombre) {
      this.errorNombre.set(true);
      this.mensajeExito.set('');
      return;
    }

    this.errorNombre.set(false);

    // Formato exacto solicitado: "El convenio [Nombre] se creó de manera exitosa"
    this.mensajeExito.set(`El convenio "${nombre}" se creó de manera exitosa`);

    // Aquí puedes incluir tu llamado al servicio HTTP si aplica
  }

  // Restablecer el formulario
  limpiarFormulario(): void {
    this.nombreConvenio.set('');
    this.descripcion.set('');
    this.fechaInicio.set('');
    this.fechaVigencia.set('');
    this.errorNombre.set(false);
    this.mensajeExito.set('');
  }

  // Ocultar alerta de éxito
  cerrarAlerta(): void {
    this.mensajeExito.set('');
  }
}