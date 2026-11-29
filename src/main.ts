import { GhibliApiClient } from "./clients/GhibliApiClient";
import { ClienteController } from "./controllers/ClienteController";
import { DiretorController } from "./controllers/DiretorController";
import { FilmeController } from "./controllers/FilmeController";
import { ImportacaoController } from "./controllers/ImportacaoController";
import { LocacaoController } from "./controllers/LocacaoController";
import { MainController } from "./controllers/MainController";
import { carregarSeed } from "./data/seed";
import { ClienteRepository } from "./repositories/ClienteRepository";
import { DiretorRepository } from "./repositories/DiretorRepository";
import { FilmeRepository } from "./repositories/FilmeRepository";
import { LocacaoRepository } from "./repositories/LocacaoRepository";
import { ClienteService } from "./services/ClienteService";
import { DiretorService } from "./services/DiretorService";
import { FilmeService } from "./services/FilmeService";
import { ImportacaoService } from "./services/ImportacaoService";
import { LocacaoService } from "./services/LocacaoService";
import { ConsoleIO } from "./utils/ConsoleIO";

async function iniciarAplicacao(): Promise<void> {
  // Repositories: única camada autorizada a manipular as coleções em memória.
  const diretorRepository = new DiretorRepository();
  const filmeRepository = new FilmeRepository();
  const clienteRepository = new ClienteRepository();
  const locacaoRepository = new LocacaoRepository();

  await carregarSeed(diretorRepository, filmeRepository, clienteRepository, locacaoRepository);

  // Services recebem apenas as dependências necessárias para aplicar as regras de negócio.
  const diretorService = new DiretorService(diretorRepository, filmeRepository);
  const filmeService = new FilmeService(filmeRepository, diretorRepository, locacaoRepository);
  const clienteService = new ClienteService(clienteRepository, locacaoRepository);
  const locacaoService = new LocacaoService(locacaoRepository, filmeRepository, clienteRepository);
  const importacaoService = new ImportacaoService(new GhibliApiClient(), filmeRepository, diretorService);

  const io = new ConsoleIO();
  const app = new MainController(
    new DiretorController(diretorService, io),
    new FilmeController(filmeService, diretorService, io),
    new ClienteController(clienteService, io),
    new LocacaoController(locacaoService, io),
    new ImportacaoController(importacaoService, io),
    io,
  );

  await app.executar();
}

iniciarAplicacao().catch((erro: unknown) => {
  console.error("Falha ao iniciar o MovieShelf CLI:", erro);
  process.exitCode = 1;
});
