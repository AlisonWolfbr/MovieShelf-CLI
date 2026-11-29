import { Cliente } from "../models/Cliente";
import { Diretor } from "../models/Diretor";
import { Filme } from "../models/Filme";
import { Locacao } from "../models/Locacao";
import { ClienteRepository } from "../repositories/ClienteRepository";
import { DiretorRepository } from "../repositories/DiretorRepository";
import { FilmeRepository } from "../repositories/FilmeRepository";
import { LocacaoRepository } from "../repositories/LocacaoRepository";

/** Dados iniciais de demonstração; todos são mantidos somente em memória. */
export async function carregarSeed(
  diretores: DiretorRepository,
  filmes: FilmeRepository,
  clientes: ClienteRepository,
  locacoes: LocacaoRepository,
): Promise<void> {
  await Promise.all([
    diretores.criar(new Diretor({ id: 1, nome: "Hayao Miyazaki" })),
    diretores.criar(new Diretor({ id: 2, nome: "Isao Takahata" })),
  ]);

  await Promise.all([
    filmes.criar(new Filme({
      id: 1,
      apiId: "2baf70d1-42bb-4437-b551-e5fed5a87abe",
      titulo: "Castle in the Sky",
      tituloOriginal: "天空の城ラピュタ",
      anoLancamento: 1986,
      duracaoMinutos: 124,
      nota: 95,
      totalCopias: 5,
      copiasDisponiveis: 4,
      diretorId: 1,
    })),
    filmes.criar(new Filme({
      id: 2,
      titulo: "My Neighbor Totoro",
      anoLancamento: 1988,
      duracaoMinutos: 86,
      nota: 93,
      totalCopias: 3,
      copiasDisponiveis: 3,
      diretorId: 1,
    })),
    filmes.criar(new Filme({
      id: 3,
      titulo: "Grave of the Fireflies",
      anoLancamento: 1988,
      duracaoMinutos: 89,
      nota: 100,
      totalCopias: 2,
      copiasDisponiveis: 2,
      diretorId: 2,
    })),
  ]);

  await Promise.all([
    clientes.criar(new Cliente({ id: 1, nome: "Ana Silva", email: "ana.silva@example.com", telefone: "47999990001" })),
    clientes.criar(new Cliente({ id: 2, nome: "Bruno Costa", email: "bruno.costa@example.com", telefone: "47999990002" })),
    clientes.criar(new Cliente({ id: 3, nome: "Carla Souza", email: "carla.souza@example.com", telefone: "47999990003" })),
    clientes.criar(new Cliente({ id: 4, nome: "Diego Lima", email: "diego.lima@example.com", telefone: "47999990004" })),
  ]);

  const dataLocacao = new Date();
  dataLocacao.setDate(dataLocacao.getDate() - 2);
  const dataPrevista = new Date();
  dataPrevista.setDate(dataPrevista.getDate() + 5);
  await locacoes.criar(new Locacao({
    id: 1,
    filmeId: 1,
    clienteId: 1,
    dataLocacao,
    dataPrevistaDevolucao: dataPrevista,
  }));
}
