import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface MenuItem {
  id: string;
  label: string;
  subItems: string[];
}

@Component({
  selector: 'app-principal',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './principal.component.html',
  styleUrl: './principal.component.scss'
})
export class PrincipalComponent {
  private readonly router = inject(Router);
  protected readonly authService = inject(AuthService);

  protected readonly user = this.authService.user;
  protected readonly currentDate = signal(this.authService.getFormattedDate());
  protected readonly isDarkMode = this.authService.isDarkMode;

  protected readonly isSidebarOpen = signal<boolean>(true);
  protected readonly activeMenuId = signal<string | null>('convenio');
  protected readonly activeSection = signal<string>('INICIO');

  protected readonly menuItems: MenuItem[] = [
    {
      id: 'convenio',
      label: 'CONVENIOS',
      subItems: ['Nuevo Convenio', 'Consultar Convenio']
    },
    {
      id: 'folios',
      label: 'FOLIOS',
      subItems: ['Generar Folios', 'Buscar Folio','Exportar Folios']
    },
    {
      id: 'ofertas',
      label: 'OFERTAS',
      subItems: ['Vincular Ofertas a Convenio', 'Consultar Oferta']
    }
  ];

  protected toggleSidebar(): void {
    this.isSidebarOpen.update(open => !open);
  }

  protected toggleSubMenu(menuId: string): void {
    this.activeMenuId.update(current => (current === menuId ? null : menuId));
  }

 selectSubItem(sub: string) {
    this.activeSection.set(sub);

    if (sub === 'Nuevo Convenio') {
      this.router.navigate(['/principal/convenios/nuevo']);
    }
    if (sub === 'Consultar Convenio') {
      this.router.navigate(['/principal/convenios/consultar']);
    }

     if (sub === 'Consultar Oferta') {
      this.router.navigate(['/principal/ofertas/consultar']);
    }

    if (sub === 'Generar Folios') {
      this.router.navigate(['/principal/folios/nuevo']);
    }

    if ( sub === 'Buscar Folio') {
      this.router.navigate(['/principal/folios/buscar']);
    }

    if ( sub === 'Exportar Folios') {
      this.router.navigate(['/principal/folios/exportar']);
    }
    if(sub === 'Vincular Ofertas a Convenio') {
      this.router.navigate(['/principal/convenios/vincular']);
    }
  }

  protected goHome(): void {
    this.activeSection.set('INICIO');
    this.router.navigate(['/principal']);
  }



  protected onLogout(): void {
    this.router.navigate(['/']);
  }
}
