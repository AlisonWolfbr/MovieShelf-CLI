import { LocacaoService } from "../services/LocacaoService";
import { ConsoleIO } from "../utils/ConsoleIO";
import { dataValida, formatarData, inteiroPositivo, mostrarErro } from "../utils/entrada";

export class LocacaoController {
  constructor(private readonly service: LocacaoService, private readonly io: ConsoleIO) {}

  public async executar(): Promise<void> {
    let voltar = false;
    while (!voltar) {
      console.clear();
      console.log("=== LOCAÇÕES ===\n1 - Registrar locação\n2 - Registrar devolução\n3 - Listar todas\n4 - Listar somente ativas\n0 - Voltar");
      const opcao = await this.io.perguntar("Escolha: ");
      try {
        switch (opcao) {
          case "1": {
            const filmeId = await inteiroPositivo(this.io, "ID do filme: ");
            const clienteId = await inteiroPositivo(this.io, "ID do cliente: ");
            const dataPrevista = await dataValida(this.io, "Data prevista para devolução (AAAA-MM-DD): ");
            const locacao = await this.service.registrar(filmeId, clienteId, dataPrevista);
            console.log(`Locação registrada com ID ${locacao.id}.`);
            break;
          }
          case "2": {
            const id = await inteiroPositivo(this.io, "ID da locação: ");
            await this.service.registrarDevolucao(id);
            console.log("Devolução registrada. A cópia voltou ao acervo.");
            break;
          }
          case "3": await this.exibir(await this.service.listar()); break;
          case "4": await this.exibir(await this.service.listarAtivas()); break;
          case "0": voltar = true; break;
          default: console.log("Opção inválida.");
        }
      } catch (erro) {
        mostrarErro(erro);
      }
      if (!voltar) await this.io.pausar();
    }
  }

  private async exibir(registros: Awaited<ReturnType<LocacaoService["listar"]>>): Promise<void> {
    if (registros.length === 0) {
      console.log("Nenhuma locação encontrada.");
      return;
    }
    for (const item of registros) {
      console.log(`\nLocação ${item.locacao.id} | Filme: ${item.tituloFilme} | Cliente: ${item.nomeCliente}`);
      console.log(`Locada em: ${formatarData(item.locacao.dataLocacao)} | Prevista: ${formatarData(item.locacao.dataPrevistaDevolucao)} | Devolução: ${formatarData(item.locacao.dataDevolucao)}`);
      console.log(`Situação: ${item.locacao.ativa ? "ATIVA" : "DEVOLVIDA"}`);
    }
  }
}
