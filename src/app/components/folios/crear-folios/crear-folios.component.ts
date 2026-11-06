import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConveniosService } from '../../../services/convenios.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-crear-folios',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './crear-folios.component.html',
  styleUrl: './crear-folios.component.scss',
})
export class CrearFoliosComponent {
  protected readonly authService = inject(AuthService);
  private readonly conveniosService = inject(ConveniosService);

  protected readonly user = this.authService.user;

  // Form Signals
  protected readonly idConvenio = signal<string>('');
  protected readonly prefijo = signal<string>('');
  protected readonly cantidad = signal<string>('');
  protected readonly fechaVigencia = signal<string>('');

  // UI Control Signals
  protected readonly mensajeExito = signal<string | null>(null);
  protected readonly errorIdConvenio = signal<boolean>(false);
  protected readonly errorPrefijo = signal<boolean>(false);
  protected readonly errorCantidad = signal<boolean>(false);
  protected readonly ejecutando = signal<boolean>(false);

  protected onEjecutar(): void {
    // 1. Validaciones locales previas al envío
    const id = this.idConvenio().trim();
    const pref = this.prefijo().trim();
    const cant = this.cantidad().trim();

    let tieneErrores = false;

    if (!id) {
      this.errorIdConvenio.set(true);
      tieneErrores = true;
    }
    if (!pref) {
      this.errorPrefijo.set(true);
      tieneErrores = true;
    }
    if (!cant || Number(cant) <= 0) {
      this.errorCantidad.set(true);
      tieneErrores = true;
    }

    if (tieneErrores) {
      return;
    }

    // 2. Bloquear botón e iniciar petición
    this.ejecutando.set(true);
    this.mensajeExito.set(null);

    const payload = {
      idConvenio: id,
      prefijo: pref,
      cantidad: Number(cant),
      vigencia: this.fechaVigencia()
    };

    this.conveniosService.crearFolios(payload).subscribe({
      next: (respuesta) => {
        console.log('Respuesta del servidor:', respuesta);
        this.mensajeExito.set('Los Folios se generaron exitosamente.');
        this.limpiarFormulario(false); // Limpia inputs sin borrar la alerta de éxito
        this.ejecutando.set(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (error) => {
        console.error('Error al crear folios:', error);
        const mensaje = error?.error?.message
          || error?.message
          || 'Error desconocido al crear los folios.';
        
        this.mensajeExito.set(`Error: ${mensaje}`);
        this.ejecutando.set(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  protected limpiarFormulario(limpiarMensaje: boolean = true): void {
    this.idConvenio.set('');
    this.prefijo.set('');
    this.cantidad.set('');
    this.fechaVigencia.set('');
    this.errorIdConvenio.set(false);
    this.errorPrefijo.set(false);
    this.errorCantidad.set(false);
    
    if (limpiarMensaje) {
      this.mensajeExito.set(null);
    }
  }

  protected cerrarAlerta(): void {
    this.mensajeExito.set(null);
  }
}