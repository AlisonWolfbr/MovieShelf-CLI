export interface ClienteProps {
  id: number;
  nome: string;
  email: string;
  telefone: string;
}

export class Cliente {
  public readonly id: number;
  public nome: string;
  public email: string;
  public telefone: string;

  constructor(props: ClienteProps) {
    this.id = props.id;
    this.nome = props.nome.trim();
    this.email = props.email.trim().toLowerCase();
    this.telefone = props.telefone.trim();
  }
}
