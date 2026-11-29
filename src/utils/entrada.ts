import { ValidacaoError } from "../errors/ErrosAplicacao";
import { ConsoleIO } from "./ConsoleIO";

export async function textoObrigatorio(io: ConsoleIO, mensagem: string): Promise<string> {
  while (true) {
    const valor = await io.perguntar(mensagem);
    if (valor.length > 0) return valor;
    console.log("O campo não pode ficar vazio.");
  }
}

export async function inteiroPositivo(io: ConsoleIO, mensagem: string, minimo = 1): Promise<number> {
  while (true) {
    const valor = Number(await io.perguntar(mensagem));
    if (Number.isInteger(valor) && valor >= minimo) return valor;
    console.log(`Informe um número inteiro maior ou igual a ${minimo}.`);
  }
}

export async function numeroEntre(io: ConsoleIO, mensagem: string, minimo: number, maximo: number): Promise<number> {
  while (true) {
    const valor = Number(await io.perguntar(mensagem));
    if (Number.isFinite(valor) && valor >= minimo && valor <= maximo) return valor;
    console.log(`Informe um número entre ${minimo} e ${maximo}.`);
  }
}

export async function dataValida(io: ConsoleIO, mensagem: string): Promise<Date> {
  while (true) {
    const texto = await textoObrigatorio(io, mensagem);
    const correspondencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (!correspondencia) {
      console.log("Use o formato AAAA-MM-DD (exemplo: 2026-12-05).");
      continue;
    }
    const [, anoTexto, mesTexto, diaTexto] = correspondencia;
    const data = new Date(Number(anoTexto), Number(mesTexto) - 1, Number(diaTexto));
    if (data.getFullYear() === Number(anoTexto) && data.getMonth() === Number(mesTexto) - 1 && data.getDate() === Number(diaTexto)) {
      return data;
    }
    console.log("A data informada não existe.");
  }
}

export function formatarData(data: Date | null): string {
  return data ? data.toLocaleDateString("pt-BR") : "Ativa";
}

export function mostrarErro(erro: unknown): void {
  if (erro instanceof Error) {
    console.log(`\n[ERRO] ${erro.message}`);
  } else {
    console.log("\n[ERRO] Ocorreu uma falha inesperada.");
  }
}

export function validarOpcao(opcao: string, permitidas: string[]): void {
  if (!permitidas.includes(opcao)) throw new ValidacaoError("Opção inválida. Escolha uma das opções do menu.");
}
