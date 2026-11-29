import { Locacao } from "../models/Locacao";
import { ClienteRepository } from "../repositories/ClienteRepository";
import { FilmeRepository } from "../repositories/FilmeRepository";
import { LocacaoRepository } from "../repositories/LocacaoRepository";
import { FilmeIndisponivelError, RegistroNaoEncontradoError, ValidacaoError } from "../errors/ErrosAplicacao";

export interface LocacaoDetalhada {
  locacao: Locacao;
  tituloFilme: string;
  nomeCliente: string;
}

export class LocacaoService {
  constructor(
    private readonly locacaoRepository: LocacaoRepository,
    private readonly filmeRepository: FilmeRepository,
    private readonly clienteRepository: ClienteRepository,
  ) {}

  public async listar(): Promise<LocacaoDetalhada[]> {
    const locacoes = await this.locacaoRepository.listar();
    return this.enriquecer(locacoes);
  }

  public async listarAtivas(): Promise<LocacaoDetalhada[]> {
    const locacoesAtivas = (await this.locacaoRepository.listar()).filter((locacao) => locacao.ativa);
    return this.enriquecer(locacoesAtivas);
  }

  public async registrar(filmeId: number, clienteId: number, dataPrevistaDevolucao: Date): Promise<Locacao> {
    const filme = await this.filmeRepository.buscarPorId(filmeId);
    if (!filme) throw new RegistroNaoEncontradoError("Filme", filmeId);

    const cliente = await this.clienteRepository.buscarPorId(clienteId);
    if (!cliente) throw new RegistroNaoEncontradoError("Cliente", clienteId);

    if (filme.copiasDisponiveis <= 0) throw new FilmeIndisponivelError(filme.titulo);

    const locacoesAtivasCliente = (await this.locacaoRepository.listarPorCliente(clienteId))
      .filter((locacao) => locacao.ativa);
    if (locacoesAtivasCliente.length >= 3) {
      throw new ValidacaoError("O cliente já atingiu o limite de 3 locações ativas.");
    }

    const agora = new Date();
    if (Number.isNaN(dataPrevistaDevolucao.getTime()) || dataPrevistaDevolucao <= agora) {
      throw new ValidacaoError("A data prevista para devolução deve ser posterior à data atual.");
    }

    const locacao = new Locacao({
      id: await this.locacaoRepository.proximoId(),
      filmeId,
      clienteId,
      dataLocacao: agora,
      dataPrevistaDevolucao,
    });

    filme.copiasDisponiveis -= 1;
    await this.filmeRepository.atualizar(filme);
    return this.locacaoRepository.criar(locacao);
  }

  public async registrarDevolucao(locacaoId: number): Promise<Locacao> {
    const locacao = await this.locacaoRepository.buscarPorId(locacaoId);
    if (!locacao) throw new RegistroNaoEncontradoError("Locação", locacaoId);
    if (!locacao.ativa) throw new ValidacaoError("Esta locação já foi devolvida.");

    const filme = await this.filmeRepository.buscarPorId(locacao.filmeId);
    if (!filme) throw new RegistroNaoEncontradoError("Filme", locacao.filmeId);

    locacao.dataDevolucao = new Date();
    filme.copiasDisponiveis = Math.min(filme.totalCopias, filme.copiasDisponiveis + 1);
    await this.filmeRepository.atualizar(filme);
    return this.locacaoRepository.atualizar(locacao);
  }

  private async enriquecer(locacoes: Locacao[]): Promise<LocacaoDetalhada[]> {
    const resultado: LocacaoDetalhada[] = [];
    for (const locacao of locacoes) {
      const [filme, cliente] = await Promise.all([
        this.filmeRepository.buscarPorId(locacao.filmeId),
        this.clienteRepository.buscarPorId(locacao.clienteId),
      ]);
      resultado.push({
        locacao,
        tituloFilme: filme?.titulo ?? "Filme removido",
        nomeCliente: cliente?.nome ?? "Cliente removido",
      });
    }
    return resultado;
  }
}
