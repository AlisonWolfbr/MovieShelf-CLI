import { ApiError } from "../errors/ErrosAplicacao";
import { GhibliFilmResponse } from "../models/GhibliFilmResponse";

const API_BASE_URL = "https://ghibliapi.vercel.app";
const TIMEOUT_MS = 10_000;

export class GhibliApiClient {
  public async listarFilmes(): Promise<GhibliFilmResponse[]> {
    const resposta = await this.requisitar(`${API_BASE_URL}/films`);
    const dados: unknown = await resposta.json();

    if (!Array.isArray(dados)) {
      throw new ApiError("A API retornou uma lista de filmes em formato inválido.");
    }

    return dados as GhibliFilmResponse[];
  }

  public async buscarFilmePorId(id: string): Promise<GhibliFilmResponse> {
    const resposta = await this.requisitar(`${API_BASE_URL}/films/${encodeURIComponent(id)}`);
    const dado: unknown = await resposta.json();

    if (typeof dado !== "object" || dado === null || !("id" in dado)) {
      throw new ApiError("A API retornou os dados do filme em formato inválido.");
    }

    return dado as GhibliFilmResponse;
  }

  private async requisitar(url: string): Promise<Response> {
    try {
      const resposta = await fetch(url, {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (resposta.status === 404) {
        throw new ApiError("Filme não encontrado na Studio Ghibli API (HTTP 404).", 404);
      }
      if (!resposta.ok) {
        throw new ApiError(`Falha na Studio Ghibli API (HTTP ${resposta.status}).`, resposta.status);
      }
      return resposta;
    } catch (erro) {
      if (erro instanceof ApiError) throw erro;
      if (erro instanceof Error && erro.name === "TimeoutError") {
        throw new ApiError("A Studio Ghibli API excedeu o tempo limite de resposta.");
      }
      throw new ApiError("Não foi possível comunicar com a Studio Ghibli API. Verifique a internet e tente novamente.");
    }
  }
}
