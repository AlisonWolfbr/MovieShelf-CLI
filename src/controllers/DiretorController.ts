import { DiretorService } from "../services/DiretorService";
import { ConsoleIO } from "../utils/ConsoleIO";
import { inteiroPositivo, mostrarErro, textoObrigatorio } from "../utils/entrada";

export class DiretorController {
  constructor(private readonly service: DiretorService, private readonly io: ConsoleIO) {}

  public async executar(): Promise<void> {
    let voltar = false;
    while (!voltar) {
      console.clear();
      console.log("=== DIRETORES ===\n1 - Cadastrar\n2 - Listar\n3 - Consultar por ID\n4 - Atualizar\n5 - Remover\n0 - Voltar");
      const opcao = await this.io.perguntar("Escolha: ");
      try {
        switch (opcao) {
          case "1": {
            const nome = await textoObrigatorio(this.io, "Nome do diretor: ");
            const diretor = await this.service.criar(nome);
            console.log(`Diretor cadastrado com ID ${diretor.id}.`);
            break;
          }
          case "2": {
            const diretores = await this.service.listar();
            if (diretores.length === 0) console.log("Nenhum diretor cadastrado.");
            for (const diretor of diretores) console.log(`${diretor.id} - ${diretor.nome}`);
            break;
          }
          case "3": {
            const id = await inteiroPositivo(this.io, "ID do diretor: ");
            const diretor = await this.service.buscarPorId(id);
            console.log(`${diretor.id} - ${diretor.nome}`);
            break;
          }
          case "4": {
            const id = await inteiroPositivo(this.io, "ID do diretor: ");
            const nome = await textoObrigatorio(this.io, "Novo nome: ");
            await this.service.atualizar(id, nome);
            console.log("Diretor atualizado com sucesso.");
            break;
          }
          case "5": {
            const id = await inteiroPositivo(this.io, "ID do diretor: ");
            await this.service.remover(id);
            console.log("Diretor removido com sucesso.");
            break;
          }
          case "0": voltar = true; break;
          default: console.log("Opção inválida.");
        }
      } catch (erro) {
        mostrarErro(erro);
      }
      if (!voltar) await this.io.pausar();
    }
  }
}
