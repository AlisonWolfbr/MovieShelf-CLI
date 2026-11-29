import { Locacao } from "../models/Locacao";

export class LocacaoRepository {
  private readonly locacoes = new Map<number, Locacao>();

  public async listar(): Promise<Locacao[]> {
    return [...this.locacoes.values()];
  }

  public async buscarPorId(id: number): Promise<Locacao | undefined> {
    return this.locacoes.get(id);
  }

  public async listarPorCliente(clienteId: number): Promise<Locacao[]> {
    return [...this.locacoes.values()].filter((locacao) => locacao.clienteId === clienteId);
  }

  public async criar(locacao: Locacao): Promise<Locacao> {
    this.locacoes.set(locacao.id, locacao);
    return locacao;
  }

  public async atualizar(locacao: Locacao): Promise<Locacao> {
    this.locacoes.set(locacao.id, locacao);
    return locacao;
  }

  public async proximoId(): Promise<number> {
    const ids = [...this.locacoes.keys()];
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
  }
}
