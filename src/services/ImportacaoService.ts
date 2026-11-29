import { GhibliApiClient } from "../clients/GhibliApiClient";
import { DuplicidadeError, ValidacaoError } from "../errors/ErrosAplicacao";
import { GhibliFilmResponse } from "../models/GhibliFilmResponse";
import { Filme } from "../models/Filme";
import { FilmeRepository } from "../repositories/FilmeRepository";
import { DiretorService } from "./DiretorService";

export interface FilmeApiResumo {
  ordem: number;
  id: string;
  titulo: string;
  diretor: string;
  ano: number;
}

export class ImportacaoService {
  constructor(
    private readonly apiClient: GhibliApiClient,
    private readonly filmeRepository: FilmeRepository,
    private readonly diretorService: DiretorService,
  ) {}

  public async listarFilmesDaApi(): Promise<FilmeApiResumo[]> {
    const resposta = await this.apiClient.listarFilmes();
    return resposta.map((filme, indice) => ({
      ordem: indice + 1,
      id: filme.id,
      titulo: filme.title,
      diretor: filme.director,
      ano: Number(filme.release_date),
    }));
  }

  public async importarPorId(apiId: string, quantidadeCopias: number): Promise<Filme> {
    if (!apiId.trim()) throw new ValidacaoError("O identificador da API é obrigatório.");
    if (!Number.isInteger(quantidadeCopias) || quantidadeCopias <= 0) {
      throw new ValidacaoError("A quantidade de cópias deve ser um número inteiro positivo.");
    }

    const filmesExistentes = await this.filmeRepository.listar();
    const jaImportado = filmesExistentes.some((filme) => filme.apiId === apiId);
    if (jaImportado) throw new DuplicidadeError("Este filme da Studio Ghibli API já foi importado para o acervo.");

    const resposta = await this.apiClient.buscarFilmePorId(apiId);
    return this.importarResposta(resposta, quantidadeCopias);
  }

  private async importarResposta(resposta: GhibliFilmResponse, quantidadeCopias: number): Promise<Filme> {
    const ano = Number(resposta.release_date);
    const duracao = Number(resposta.running_time);
    const nota = Number(resposta.rt_score);

    if (!resposta.title?.trim() || !resposta.director?.trim() ||
        !Number.isInteger(ano) || ano < 1900 ||
        !Number.isFinite(duracao) || duracao <= 0 ||
        !Number.isFinite(nota) || nota < 0 || nota > 100) {
      throw new ValidacaoError("A API retornou dados incompletos ou inválidos para a importação.");
    }

    const diretor = await this.diretorService.obterOuCriarPorNome(resposta.director);
    const filme = new Filme({
      id: await this.filmeRepository.proximoId(),
      apiId: resposta.id,
      titulo: resposta.title,
      tituloOriginal: resposta.original_title,
      anoLancamento: ano,
      duracaoMinutos: Math.round(duracao),
      nota,
      totalCopias: quantidadeCopias,
      copiasDisponiveis: quantidadeCopias,
      diretorId: diretor.id,
    });

    return this.filmeRepository.criar(filme);
  }
}
