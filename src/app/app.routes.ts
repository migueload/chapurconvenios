import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { PrincipalComponent } from './components/principal/principal.component';
import { DashboardHomeComponent } from './components/principal/dashboard-home/dashboard-home.component'; 
import { CrearConvenioComponent } from './components/convenios/crear-convenios/crear-convenio.component';
import { ConsultarConvenioComponent } from './components/convenios/consultar-convenios/consultar-convenio.component'; 
import { CrearFoliosComponent } from './components/folios/crear-folios/crear-folios.component';
import { BuscarFolioComponent } from './components/folios/buscar-folio/buscar-folio.component';
import { ExportarFoliosComponent } from './components/folios/exportar-folios/exportar-folios.component';
import { VincularOfertasConvenioComponent } from './components/convenios/vincular-ofertas-convenio/vincular-ofertas-convenio.component';
import { OfertasComponent } from './components/ofertas/consultar-oferta.component';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent
  },
  {
    path: 'principal',
    component: PrincipalComponent,
    children: [
      {
        path: '',
        component: DashboardHomeComponent 
      },
      {
        path: 'convenios/nuevo',
        component: CrearConvenioComponent 
      },
      {
        path: 'convenios/consultar',
        component: ConsultarConvenioComponent
      },
      {
        path: 'convenios/vincular',
        component: VincularOfertasConvenioComponent
      },
      {
        path: 'folios/nuevo',
        component: CrearFoliosComponent
      },
      {
        path: 'folios/buscar',
        component: BuscarFolioComponent
      },
      {
        path: 'folios/exportar',
        component: ExportarFoliosComponent
      },
      {
        path: 'ofertas/consultar',
        component: OfertasComponent
      }
     
    ]
  },
  {
    path: 'inicio',
    redirectTo: 'principal'
  },
  {
    path: '**',
    redirectTo: ''
  }
];