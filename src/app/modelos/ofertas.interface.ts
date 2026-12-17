export interface OfertaResponse {
  id: number;
  descripcion: string;
  descuento: string;
}

export interface OfertaConvenioDetalle {
  id: number;
  idConvenio: number;
  idOferta: number;
  descripcionOferta: string;
  observacionesOferta: string | null;
  fechaRegistro: string;
}
