export interface LocacaoProps {
  id: number;
  filmeId: number;
  clienteId: number;
  dataLocacao: Date;
  dataPrevistaDevolucao: Date;
  dataDevolucao?: Date | null;
}

export class Locacao {
  public readonly id: number;
  public filmeId: number;
  public clienteId: number;
  public dataLocacao: Date;
  public dataPrevistaDevolucao: Date;
  public dataDevolucao: Date | null;

  constructor(props: LocacaoProps) {
    this.id = props.id;
    this.filmeId = props.filmeId;
    this.clienteId = props.clienteId;
    this.dataLocacao = new Date(props.dataLocacao);
    this.dataPrevistaDevolucao = new Date(props.dataPrevistaDevolucao);
    this.dataDevolucao = props.dataDevolucao ? new Date(props.dataDevolucao) : null;
  }

  public get ativa(): boolean {
    return this.dataDevolucao === null;
  }
}
