export interface FoliosResponse {
  id: number;
  folio: string;
  fechaRegistro: string;
  fechaInicio: string;
  fechaFin: string | number;
  estatus: string;
  status?: string;
  idCliente?: string | number | null;

  // Campos devueltos por /exportar/{id}
  FOLIO?: string;
  FECHA_REGISTRO?: string | null;
  FECHA_INICIO?: string | null;
  FECHA_FIN?: string | number | null;
  CONVENIO_ID?: number | null;
  ESTATUS?: string | null;
}

export interface OfertaConvenio {
  idOferta: number;
  foliofer?: string;
  descripcion?: string;
  observaciones?: string;
  fecini?: string;
  fecfin?: string;
  fecelab?: string;
  fecestado?: string;
  pordescto?: number;
  porprove?: number;
  importe?: number;
  mincompra?: number;
  maxpzas?: number;
  vtaespzas?: number;
  vtaespesos?: number;
  soloempleados?: number;
  enbilletera?: number;
  excluyente?: number;
  porhora?: number;
  idedosofe?: number;
  idnivel?: number;
  idmotivo?: number;
  idalcance?: number;
  idobjofe?: number;
  idtipo?: number;
  idtipodesc?: number;
  idclaofer?: number;
  bitvigofer?: number;
  idplaza?: number;
  iddescuento?: number;
  elaboro?: number;
  solicito?: number;
  idareadelab?: number;
}

export interface DatosConvenio {
  id: number;
  fechaInicio?: string;
  fechaFin?: string;
  idUsuario?: number;
  nombre?: string;
  descripcion?: string;
  estatus?: string;
  ofertas?: OfertaConvenio[];
}

export interface BuscarFolioResponse {
  id: number;
  folio: string;
  estatus: string;
  vigencia?: string;
  datosConvenio?: DatosConvenio;
}

export interface CrearFoliosRequest {
  idConvenio: number;
  prefijo: string;
  cantidad?: number | null;
  vigencia?: string;
}

export interface GenerarFoliosAutomaticoPayload {
  idConvenio: number;
  prefijo: string;
  cantidad: number | null;
  vigencia: string;
}

export interface GenerarFoliosNominaPayload {
  idConvenio: number;
  prefijo: string;
  cantidad?: number | null;
  vigencia: string;
  archivo: File;
}
