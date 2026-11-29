import { Filme } from "../models/Filme";

export class FilmeRepository {
  private readonly filmes = new Map<number, Filme>();

  public async listar(): Promise<Filme[]> {
    return [...this.filmes.values()];
  }

  public async buscarPorId(id: number): Promise<Filme | undefined> {
    return this.filmes.get(id);
  }

  public async buscarPorTitulo(titulo: string): Promise<Filme[]> {
    const termo = titulo.trim().toLocaleLowerCase("pt-BR");
    return [...this.filmes.values()].filter((filme) =>
      filme.titulo.toLocaleLowerCase("pt-BR").includes(termo),
    );
  }

  public async criar(filme: Filme): Promise<Filme> {
    this.filmes.set(filme.id, filme);
    return filme;
  }

  public async atualizar(filme: Filme): Promise<Filme> {
    this.filmes.set(filme.id, filme);
    return filme;
  }

  public async remover(id: number): Promise<boolean> {
    return this.filmes.delete(id);
  }

  public async proximoId(): Promise<number> {
    const ids = [...this.filmes.keys()];
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
  }
}
