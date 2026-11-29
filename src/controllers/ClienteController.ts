import { ClienteService } from "../services/ClienteService";
import { ConsoleIO } from "../utils/ConsoleIO";
import { inteiroPositivo, mostrarErro, textoObrigatorio } from "../utils/entrada";

export class ClienteController {
  constructor(private readonly service: ClienteService, private readonly io: ConsoleIO) {}

  public async executar(): Promise<void> {
    let voltar = false;
    while (!voltar) {
      console.clear();
      console.log("=== CLIENTES ===\n1 - Cadastrar\n2 - Listar\n3 - Consultar por ID\n4 - Atualizar\n5 - Remover\n0 - Voltar");
      const opcao = await this.io.perguntar("Escolha: ");
      try {
        switch (opcao) {
          case "1": {
            const dados = await this.coletarDados();
            const cliente = await this.service.criar(dados.nome, dados.email, dados.telefone);
            console.log(`Cliente cadastrado com ID ${cliente.id}.`);
            break;
          }
          case "2": {
            const clientes = await this.service.listar();
            if (clientes.length === 0) console.log("Nenhum cliente cadastrado.");
            for (const cliente of clientes) console.log(`${cliente.id} - ${cliente.nome} | ${cliente.email} | ${cliente.telefone}`);
            break;
          }
          case "3": {
            const id = await inteiroPositivo(this.io, "ID do cliente: ");
            const cliente = await this.service.buscarPorId(id);
            console.log(`${cliente.id} - ${cliente.nome} | ${cliente.email} | ${cliente.telefone}`);
            break;
          }
          case "4": {
            const id = await inteiroPositivo(this.io, "ID do cliente: ");
            const dados = await this.coletarDados();
            await this.service.atualizar(id, dados.nome, dados.email, dados.telefone);
            console.log("Cliente atualizado com sucesso.");
            break;
          }
          case "5": {
            const id = await inteiroPositivo(this.io, "ID do cliente: ");
            await this.service.remover(id);
            console.log("Cliente removido com sucesso.");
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

  private async coletarDados(): Promise<{ nome: string; email: string; telefone: string }> {
    return {
      nome: await textoObrigatorio(this.io, "Nome: "),
      email: await textoObrigatorio(this.io, "E-mail: "),
      telefone: await textoObrigatorio(this.io, "Telefone: "),
    };
  }
}
