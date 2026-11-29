export interface FilmeProps {
  id: number;
  apiId?: string | null;
  titulo: string;
  tituloOriginal?: string | null;
  anoLancamento: number;
  duracaoMinutos: number;
  nota: number;
  totalCopias: number;
  copiasDisponiveis: number;
  diretorId: number;
}

export class Filme {
  public readonly id: number;
  public apiId: string | null;
  public titulo: string;
  public tituloOriginal: string | null;
  public anoLancamento: number;
  public duracaoMinutos: number;
  public nota: number;
  public totalCopias: number;
  public copiasDisponiveis: number;
  public diretorId: number;

  constructor(props: FilmeProps) {
    this.id = props.id;
    this.apiId = props.apiId ?? null;
    this.titulo = props.titulo.trim();
    this.tituloOriginal = props.tituloOriginal?.trim() || null;
    this.anoLancamento = props.anoLancamento;
    this.duracaoMinutos = props.duracaoMinutos;
    this.nota = props.nota;
    this.totalCopias = props.totalCopias;
    this.copiasDisponiveis = props.copiasDisponiveis;
    this.diretorId = props.diretorId;
  }
}
