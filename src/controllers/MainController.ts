import { ClienteController } from "./ClienteController";
import { DiretorController } from "./DiretorController";
import { FilmeController } from "./FilmeController";
import { ImportacaoController } from "./ImportacaoController";
import { LocacaoController } from "./LocacaoController";
import { ConsoleIO } from "../utils/ConsoleIO";
import { exibirMenuPrincipal } from "../menus/menuPrincipal";
import { mostrarErro } from "../utils/entrada";

export class MainController {
  constructor(
    private readonly diretorController: DiretorController,
    private readonly filmeController: FilmeController,
    private readonly clienteController: ClienteController,
    private readonly locacaoController: LocacaoController,
    private readonly importacaoController: ImportacaoController,
    private readonly io: ConsoleIO,
  ) {}

  public async executar(): Promise<void> {
    let continuar = true;
    while (continuar) {
      exibirMenuPrincipal();
      const opcao = await this.io.perguntar("Escolha uma opção: ");
      try {
        switch (opcao) {
          case "1": await this.diretorController.executar(); break;
          case "2": await this.filmeController.executar(); break;
          case "3": await this.clienteController.executar(); break;
          case "4": await this.locacaoController.executar(); break;
          case "5": await this.importacaoController.executar(); await this.io.pausar(); break;
          case "0": continuar = false; break;
          default: console.log("Opção inválida. Escolha uma opção exibida no menu."); await this.io.pausar();
        }
      } catch (erro) {
        mostrarErro(erro);
        await this.io.pausar();
      }
    }
    console.log("\nMovieShelf CLI encerrado. Obrigado por utilizar o sistema!");
    this.io.encerrar();
  }
}
