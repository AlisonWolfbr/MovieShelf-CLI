import { Cliente } from "../models/Cliente";

export class ClienteRepository {
  private readonly clientes = new Map<number, Cliente>();

  public async listar(): Promise<Cliente[]> {
    return [...this.clientes.values()];
  }

  public async buscarPorId(id: number): Promise<Cliente | undefined> {
    return this.clientes.get(id);
  }

  public async buscarPorEmail(email: string): Promise<Cliente | undefined> {
    const normalizado = email.trim().toLowerCase();
    return [...this.clientes.values()].find((cliente) => cliente.email === normalizado);
  }

  public async criar(cliente: Cliente): Promise<Cliente> {
    this.clientes.set(cliente.id, cliente);
    return cliente;
  }

  public async atualizar(cliente: Cliente): Promise<Cliente> {
    this.clientes.set(cliente.id, cliente);
    return cliente;
  }

  public async remover(id: number): Promise<boolean> {
    return this.clientes.delete(id);
  }

  public async proximoId(): Promise<number> {
    const ids = [...this.clientes.keys()];
    return ids.length === 0 ? 1 : Math.max(...ids) + 1;
  }
}
