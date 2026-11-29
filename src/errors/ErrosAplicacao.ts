export class RegistroNaoEncontradoError extends Error {
  constructor(entidade: string, identificador: string | number) {
    super(`${entidade} não encontrado(a): ${identificador}.`);
    this.name = "RegistroNaoEncontradoError";
  }
}

export class ValidacaoError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ValidacaoError";
  }
}

export class FilmeIndisponivelError extends Error {
  constructor(titulo: string) {
    super(`Não há cópias disponíveis do filme "${titulo}".`);
    this.name = "FilmeIndisponivelError";
  }
}

export class ApiError extends Error {
  constructor(mensagem: string, public readonly status?: number) {
    super(mensagem);
    this.name = "ApiError";
  }
}

export class DuplicidadeError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "DuplicidadeError";
  }
}
