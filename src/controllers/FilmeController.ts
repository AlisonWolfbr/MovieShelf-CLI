import { FilmeService } from "../services/FilmeService";
import { DiretorService } from "../services/DiretorService";
import { ConsoleIO } from "../utils/ConsoleIO";
import { inteiroPositivo, mostrarErro, numeroEntre, textoObrigatorio } from "../utils/entrada";

export class FilmeController {
  constructor(
    private readonly service: FilmeService,
    private readonly diretorService: DiretorService,
    private readonly io: ConsoleIO,
  ) {}

  public async executar(): Promise<void> {
    let voltar = false;
    while (!voltar) {
      console.clear();
      console.log("=== FILMES ===\n1 - Cadastrar\n2 - Listar\n3 - Consultar por ID\n4 - Buscar por título\n5 - Atualizar\n6 - Remover\n0 - Voltar");
      const opcao = await this.io.perguntar("Escolha: ");
      try {
        switch (opcao) {
          case "1": await this.cadastrar(); break;
          case "2": await this.listar(); break;
          case "3": {
            const id = await inteiroPositivo(this.io, "ID do filme: ");
            this.exibirFilme(await this.service.buscarPorId(id));
            break;
          }
          case "4": {
            const titulo = await textoObrigatorio(this.io, "Parte do título: ");
            const filmes = await this.service.buscarPorTitulo(titulo);
            if (filmes.length === 0) console.log("Nenhum filme encontrado.");
            for (const filme of filmes) this.exibirFilme(filme);
            break;
          }
          case "5": await this.atualizar(); break;
          case "6": {
            const id = await inteiroPositivo(this.io, "ID do filme: ");
            await this.service.remover(id);
            console.log("Filme removido com sucesso.");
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

  private async cadastrar(): Promise<void> {
    const dados = await this.coletarDados();
    const filme = await this.service.criar({ ...dados, copiasDisponiveis: dados.totalCopias });
    console.log(`Filme cadastrado com ID ${filme.id}.`);
  }

  private async atualizar(): Promise<void> {
    const id = await inteiroPositivo(this.io, "ID do filme: ");
    const dados = await this.coletarDados();
    const disponiveis = await inteiroPositivo(this.io, "Cópias disponíveis (0 ou mais): ", 0);
    const filme = await this.service.atualizar(id, { ...dados, copiasDisponiveis: disponiveis });
    console.log(`Filme ${filme.id} atualizado com sucesso.`);
  }

  private async coletarDados(): Promise<{ titulo: string; anoLancamento: number; duracaoMinutos: number; nota: number; totalCopias: number; diretorId: number }> {
    const diretores = await this.diretorService.listar();
    console.log("\nDiretores cadastrados:");
    for (const diretor of diretores) console.log(`${diretor.id} - ${diretor.nome}`);
    const titulo = await textoObrigatorio(this.io, "Título: ");
    const anoLancamento = await inteiroPositivo(this.io, "Ano de lançamento: ", 1900);
    const duracaoMinutos = await inteiroPositivo(this.io, "Duração em minutos: ");
    const nota = await numeroEntre(this.io, "Nota (0 a 100): ", 0, 100);
    const totalCopias = await inteiroPositivo(this.io, "Total de cópias: ");
    const diretorId = await inteiroPositivo(this.io, "ID do diretor: ");
    return { titulo, anoLancamento, duracaoMinutos, nota, totalCopias, diretorId };
  }

  private async listar(): Promise<void> {
    const [filmes, diretores, totalDisponivel] = await Promise.all([
      this.service.listar(), this.diretorService.listar(), this.service.totalCopiasDisponiveis(),
    ]);
    if (filmes.length === 0) console.log("Nenhum filme cadastrado.");
    for (const filme of filmes) {
      const diretor = diretores.find((item) => item.id === filme.diretorId);
      console.log(`${filme.id} - ${filme.titulo} (${filme.anoLancamento}) | ${diretor?.nome ?? "Diretor não encontrado"} | Nota ${filme.nota} | Disponíveis: ${filme.copiasDisponiveis}/${filme.totalCopias}`);
    }
    console.log(`\nTotal de cópias disponíveis no acervo: ${totalDisponivel}`);
  }

  private exibirFilme(filme: Awaited<ReturnType<FilmeService["buscarPorId"]>>): void {
    console.log(`\nID: ${filme.id} | ${filme.titulo}`);
    console.log(`Ano: ${filme.anoLancamento} | Duração: ${filme.duracaoMinutos} min | Nota: ${filme.nota}`);
    console.log(`Cópias: ${filme.copiasDisponiveis}/${filme.totalCopias} disponíveis`);
    if (filme.apiId) console.log(`Studio Ghibli API ID: ${filme.apiId}`);
  }
}
