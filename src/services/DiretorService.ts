import { Diretor } from "../models/Diretor";
import { DiretorRepository } from "../repositories/DiretorRepository";
import { FilmeRepository } from "../repositories/FilmeRepository";
import { DuplicidadeError, RegistroNaoEncontradoError, ValidacaoError } from "../errors/ErrosAplicacao";

export class DiretorService {
  constructor(
    private readonly diretorRepository: DiretorRepository,
    private readonly filmeRepository: FilmeRepository,
  ) {}

  public async listar(): Promise<Diretor[]> {
    return this.diretorRepository.listar();
  }

  public async buscarPorId(id: number): Promise<Diretor> {
    const diretor = await this.diretorRepository.buscarPorId(id);
    if (!diretor) throw new RegistroNaoEncontradoError("Diretor", id);
    return diretor;
  }

  public async criar(nome: string): Promise<Diretor> {
    const nomeLimpo = this.validarNome(nome);
    if (await this.diretorRepository.buscarPorNome(nomeLimpo)) {
      throw new DuplicidadeError(`O diretor "${nomeLimpo}" já está cadastrado.`);
    }
    const diretor = new Diretor({ id: await this.diretorRepository.proximoId(), nome: nomeLimpo });
    return this.diretorRepository.criar(diretor);
  }

  public async obterOuCriarPorNome(nome: string): Promise<Diretor> {
    const existente = await this.diretorRepository.buscarPorNome(nome);
    return existente ?? this.criar(nome);
  }

  public async atualizar(id: number, nome: string): Promise<Diretor> {
    const diretor = await this.buscarPorId(id);
    const nomeLimpo = this.validarNome(nome);
    const duplicado = await this.diretorRepository.buscarPorNome(nomeLimpo);
    if (duplicado && duplicado.id !== id) {
      throw new DuplicidadeError(`O diretor "${nomeLimpo}" já está cadastrado.`);
    }
    diretor.nome = nomeLimpo;
    return this.diretorRepository.atualizar(diretor);
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);
    const possuiFilmes = (await this.filmeRepository.listar()).some((filme) => filme.diretorId === id);
    if (possuiFilmes) {
      throw new ValidacaoError("Não é possível remover este diretor porque há filmes vinculados a ele.");
    }
    await this.diretorRepository.remover(id);
  }

  private validarNome(nome: string): string {
    const nomeLimpo = nome.trim();
    if (nomeLimpo.length < 2) throw new ValidacaoError("Informe um nome de diretor com pelo menos 2 caracteres.");
    return nomeLimpo;
  }
}
