import { ImportacaoService } from "../services/ImportacaoService";
import { ConsoleIO } from "../utils/ConsoleIO";
import { inteiroPositivo, mostrarErro } from "../utils/entrada";

export class ImportacaoController {
  constructor(private readonly service: ImportacaoService, private readonly io: ConsoleIO) {}

  public async executar(): Promise<void> {
    try {
      console.clear();
      console.log("=== IMPORTAR FILME DA STUDIO GHIBLI API ===");
      console.log("Consultando filmes disponíveis na API...");
      const filmes = await this.service.listarFilmesDaApi();
      for (const filme of filmes) {
        console.log(`${filme.ordem}. ${filme.titulo} (${filme.ano}) | Diretor: ${filme.diretor}`);
      }
      console.log("\n0 - Cancelar");
      const ordem = await inteiroPositivo(this.io, "Número do filme que deseja importar (0 para cancelar): ", 0);
      if (ordem === 0) return;
      const selecionado = filmes.find((filme) => filme.ordem === ordem);
      if (!selecionado) {
        console.log("Número não encontrado na lista exibida.");
        return;
      }
      const copias = await inteiroPositivo(this.io, "Quantidade de cópias para o acervo: ");
      const filme = await this.service.importarPorId(selecionado.id, copias);
      console.log(`\nFilme "${filme.titulo}" importado com sucesso. ID interno: ${filme.id}.`);
      console.log(`Diretor vinculado: ID ${filme.diretorId}. Cópias: ${filme.copiasDisponiveis}.`);
    } catch (erro) {
      mostrarErro(erro);
      console.log("A aplicação continua disponível. Retorne ao menu e tente novamente.");
    }
  }
}
