import { Filme, FilmeProps } from "../models/Filme";
import { FilmeRepository } from "../repositories/FilmeRepository";
import { DiretorRepository } from "../repositories/DiretorRepository";
import { LocacaoRepository } from "../repositories/LocacaoRepository";
import { RegistroNaoEncontradoError, ValidacaoError } from "../errors/ErrosAplicacao";

export type DadosNovoFilme = Omit<FilmeProps, "id" | "apiId">;

export class FilmeService {
  constructor(
    private readonly filmeRepository: FilmeRepository,
    private readonly diretorRepository: DiretorRepository,
    private readonly locacaoRepository: LocacaoRepository,
  ) {}

  public async listar(): Promise<Filme[]> {
    return this.filmeRepository.listar();
  }

  public async buscarPorId(id: number): Promise<Filme> {
    const filme = await this.filmeRepository.buscarPorId(id);
    if (!filme) throw new RegistroNaoEncontradoError("Filme", id);
    return filme;
  }

  public async buscarPorTitulo(titulo: string): Promise<Filme[]> {
    if (!titulo.trim()) throw new ValidacaoError("Informe um título para a busca.");
    return this.filmeRepository.buscarPorTitulo(titulo);
  }

  public async criar(dados: DadosNovoFilme): Promise<Filme> {
    await this.validarDados(dados);
    const filme = new Filme({ id: await this.filmeRepository.proximoId(), ...dados, apiId: null });
    return this.filmeRepository.criar(filme);
  }

  public async atualizar(id: number, dados: DadosNovoFilme): Promise<Filme> {
    const filme = await this.buscarPorId(id);
    await this.validarDados(dados, id);
    filme.titulo = dados.titulo.trim();
    filme.anoLancamento = dados.anoLancamento;
    filme.duracaoMinutos = dados.duracaoMinutos;
    filme.nota = dados.nota;
    filme.totalCopias = dados.totalCopias;
    filme.copiasDisponiveis = dados.copiasDisponiveis;
    filme.diretorId = dados.diretorId;
    return this.filmeRepository.atualizar(filme);
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);
    const possuiHistoricoLocacao = (await this.locacaoRepository.listar()).some(
      (locacao) => locacao.filmeId === id,
    );
    if (possuiHistoricoLocacao) {
      throw new ValidacaoError("Não é possível remover um filme que possui histórico de locações.");
    }
    await this.filmeRepository.remover(id);
  }

  public async totalCopiasDisponiveis(): Promise<number> {
    return (await this.filmeRepository.listar()).reduce(
      (total, filme) => total + filme.copiasDisponiveis,
      0,
    );
  }

  private async validarDados(dados: DadosNovoFilme, filmeId?: number): Promise<void> {
    if (!dados.titulo.trim()) throw new ValidacaoError("O título do filme é obrigatório.");
    if (!Number.isInteger(dados.anoLancamento) || dados.anoLancamento < 1900 || dados.anoLancamento > 2100) {
      throw new ValidacaoError("O ano de lançamento deve ser um número inteiro entre 1900 e 2100.");
    }
    if (!Number.isInteger(dados.duracaoMinutos) || dados.duracaoMinutos <= 0) {
      throw new ValidacaoError("A duração deve ser um número inteiro positivo.");
    }
    if (!Number.isFinite(dados.nota) || dados.nota < 0 || dados.nota > 100) {
      throw new ValidacaoError("A nota deve estar entre 0 e 100.");
    }
    if (!Number.isInteger(dados.totalCopias) || dados.totalCopias <= 0) {
      throw new ValidacaoError("O total de cópias deve ser um número inteiro positivo.");
    }
    if (!Number.isInteger(dados.copiasDisponiveis) || dados.copiasDisponiveis < 0 || dados.copiasDisponiveis > dados.totalCopias) {
      throw new ValidacaoError("As cópias disponíveis devem estar entre 0 e o total de cópias.");
    }
    if (!(await this.diretorRepository.buscarPorId(dados.diretorId))) {
      throw new RegistroNaoEncontradoError("Diretor", dados.diretorId);
    }
    if (filmeId !== undefined) {
      const locacoesAtivas = (await this.locacaoRepository.listar()).filter(
        (locacao) => locacao.filmeId === filmeId && locacao.ativa,
      ).length;
      if (dados.totalCopias - dados.copiasDisponiveis !== locacoesAtivas) {
        throw new ValidacaoError("O total de cópias menos as disponíveis deve corresponder às locações ativas deste filme.");
      }
    }
  }
}
