export interface DiretorProps {
  id: number;
  nome: string;
}

export class Diretor {
  public readonly id: number;
  public nome: string;

  constructor(props: DiretorProps) {
    this.id = props.id;
    this.nome = props.nome.trim();
  }
}
