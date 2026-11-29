import { Cliente } from "../models/Cliente";
import { ClienteRepository } from "../repositories/ClienteRepository";
import { LocacaoRepository } from "../repositories/LocacaoRepository";
import { DuplicidadeError, RegistroNaoEncontradoError, ValidacaoError } from "../errors/ErrosAplicacao";

export class ClienteService {
  constructor(
    private readonly clienteRepository: ClienteRepository,
    private readonly locacaoRepository: LocacaoRepository,
  ) {}

  public async listar(): Promise<Cliente[]> {
    return this.clienteRepository.listar();
  }

  public async buscarPorId(id: number): Promise<Cliente> {
    const cliente = await this.clienteRepository.buscarPorId(id);
    if (!cliente) throw new RegistroNaoEncontradoError("Cliente", id);
    return cliente;
  }

  public async criar(nome: string, email: string, telefone: string): Promise<Cliente> {
    this.validarDados(nome, email, telefone);
    const emailNormalizado = email.trim().toLowerCase();
    if (await this.clienteRepository.buscarPorEmail(emailNormalizado)) {
      throw new DuplicidadeError(`O e-mail "${emailNormalizado}" já está cadastrado.`);
    }
    const cliente = new Cliente({
      id: await this.clienteRepository.proximoId(),
      nome,
      email: emailNormalizado,
      telefone,
    });
    return this.clienteRepository.criar(cliente);
  }

  public async atualizar(id: number, nome: string, email: string, telefone: string): Promise<Cliente> {
    const cliente = await this.buscarPorId(id);
    this.validarDados(nome, email, telefone);
    const emailNormalizado = email.trim().toLowerCase();
    const duplicado = await this.clienteRepository.buscarPorEmail(emailNormalizado);
    if (duplicado && duplicado.id !== id) {
      throw new DuplicidadeError(`O e-mail "${emailNormalizado}" já está cadastrado.`);
    }
    cliente.nome = nome.trim();
    cliente.email = emailNormalizado;
    cliente.telefone = telefone.trim();
    return this.clienteRepository.atualizar(cliente);
  }

  public async remover(id: number): Promise<void> {
    await this.buscarPorId(id);
    const possuiHistoricoLocacao = (await this.locacaoRepository.listar()).some(
      (locacao) => locacao.clienteId === id,
    );
    if (possuiHistoricoLocacao) {
      throw new ValidacaoError("Não é possível remover um cliente que possui histórico de locações.");
    }
    await this.clienteRepository.remover(id);
  }

  private validarDados(nome: string, email: string, telefone: string): void {
    if (nome.trim().length < 2) throw new ValidacaoError("O nome deve possuir pelo menos 2 caracteres.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new ValidacaoError("Informe um endereço de e-mail válido.");
    }
    if (telefone.trim().length < 8) throw new ValidacaoError("Informe um telefone válido.");
  }
}
