import { createInterface, Interface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

export class ConsoleIO {
  private readonly readline: Interface;

  constructor() {
    this.readline = createInterface({ input: stdin, output: stdout });
  }

  public async perguntar(mensagem: string): Promise<string> {
    return (await this.readline.question(mensagem)).trim();
  }

  public async pausar(): Promise<void> {
    await this.readline.question("\nPressione ENTER para continuar...");
  }

  public encerrar(): void {
    this.readline.close();
  }
}
