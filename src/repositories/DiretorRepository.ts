import { Diretor } from "../models/Diretor";

export class DiretorRepository {
  private readonly diretores = new Map<number, Diretor>();

  public async listar(): Promise<Diretor[]> {
    return [...this.diretores.values()];
  }

  public async buscarPorId(id: number): Promise<Diretor | undefined> {
    return this.diretores.get(id);
  }

  public async buscarPorNome(nome: string): Promise<Diretor | undefined> {
    const nomeNormalizado = nome.trim().toLocaleLowerCase("pt-BR");
    return [...this.diretores.values()].find(
      (diretor) => diretor.nome.toLocaleLowerCase("pt-BR") === nomeNormalizado,
    );
  }

  public async criar(diretor: Diretor): Promise<Diretor> {
    this.diretores.set(diretor.id, diretor);
    return diretor;
  }

  public async atualizar(diretor: Diretor): Promise<Diretor> {
    this.diretores.set(diretor.id, diretor);
    return diretor;
  }

  public async remover(id: number): Promise<boolean> {
    return this.diretores.delete(id);
  }

  public async proximoId(): Promise<number> {
    const ids = [...this.diretores.keys()];
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
  }
}
