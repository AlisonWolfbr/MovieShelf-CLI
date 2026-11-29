# MovieShelf CLI

Sistema de gerenciamento de uma pequena locadora de filmes, executado pelo terminal, desenvolvido em **Node.js e TypeScript** como projeto avaliativo do Módulo 01 - Desenvolvedor(a) Back End Node.

> **Importante:** a aplicação mantém os dados em memória durante a execução. O banco PostgreSQL é um entregável independente para demonstrar modelagem, DDL, DML e consultas relacionais. **A aplicação não se conecta ao PostgreSQL.** A única comunicação externa da aplicação é com a Studio Ghibli API.

**Estudante:** `PREENCHER COM O NOME DO(A) ESTUDANTE`

## 1. Objetivo

Construir uma aplicação CLI que permita administrar diretores, filmes, clientes e locações, incluindo devoluções e importação de filmes de uma API pública. O projeto também apresenta um modelo relacional para a locadora, implementado separadamente em PostgreSQL.

## 2. Tecnologias utilizadas

- Node.js 18 ou superior (recomendado Node.js 20 ou 22).
- TypeScript 5.
- `fetch` nativo do Node.js e `async/await` para integração HTTP.
- PostgreSQL para o projeto de banco de dados independente.
- Git e GitHub para versionamento.

Dependências de desenvolvimento: `typescript`, `tsx` e `@types/node`. Não há biblioteca externa necessária em tempo de execução.

## 3. Requisitos para execução

- Node.js 18 ou superior e npm.
- Acesso à internet para importar filmes da Studio Ghibli API.
- PostgreSQL instalado somente para executar o entregável `database/script.sql`.

Verifique as versões:

```bash
node --version
npm --version
```

## 4. Instalação e execução da aplicação

Clone o repositório e entre na pasta:

```bash
git clone URL_DO_REPOSITORIO
cd movieshelf-cli
npm install
```

Execute em modo de desenvolvimento:

```bash
npm run dev
```

Compile o TypeScript:

```bash
npm run build
```

Execute a versão compilada:

```bash
npm start
```

Valide os tipos sem gerar arquivos:

```bash
npm run check
```

Ao iniciar, a aplicação carrega o seed em memória e apresenta o menu principal. Os registros criados durante a execução são perdidos quando o processo é encerrado, conforme especificado no enunciado.

## 5. Banco de dados PostgreSQL

O DER e o script SQL estão na pasta `database/`:

- `diagrama-der.png`: diagrama Entidade-Relacionamento.
- `diagrama-der.dot`: fonte editável do diagrama Graphviz.
- `script.sql`: criação das tabelas, dados de exemplo, demonstrações de UPDATE/DELETE e relatórios SQL.

O script foi organizado em três seções: DDL, DML e consultas/relatórios. Para executá-lo em um banco vazio pelo `psql`:

```bash
createdb movieshelf
psql -d movieshelf -f database/script.sql
```

Também é possível abrir `database/script.sql` no pgAdmin ou DBeaver e executar o arquivo integralmente.

### Entidades e relacionamentos

- **Diretores (1:N) Filmes:** um diretor pode estar associado a vários filmes; cada filme possui um diretor.
- **Filmes (1:N) Locações:** um filme pode aparecer em várias locações ao longo do tempo.
- **Clientes (1:N) Locações:** um cliente pode realizar várias locações.

As tabelas possuem PKs, FKs e restrições como `NOT NULL`, `UNIQUE` e `CHECK`. O campo `filmes.api_id` é único e aceita `NULL`, permitindo cadastrar manualmente filmes que não vieram da API.

### Relatórios entregues no SQL

1. Filmes disponíveis para locação.
2. Filmes atualmente locados.
3. Quantidade de filmes por diretor.
4. Quantidade de locações por filme.
5. Clientes com locações ativas.
6. Três filmes com maior nota.

As consultas usam `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `ORDER BY`, `LIMIT` e funções de agregação.

## 6. API utilizada

**Studio Ghibli API:** <https://ghibliapi.vercel.app>

Endpoints utilizados:

- `GET https://ghibliapi.vercel.app/films` — lista os filmes disponíveis.
- `GET https://ghibliapi.vercel.app/films/{id}` — busca os dados de um filme pelo identificador.

A resposta externa é tipada pela interface `GhibliFilmResponse`. A camada `Clients` utiliza `fetch`, `async/await`, timeout de 10 segundos e converte respostas HTTP inválidas/falhas de comunicação em `ApiError`.

Na importação, a resposta é transformada em uma instância simplificada de `Filme`. O diretor é localizado pelo nome ou cadastrado automaticamente. O sistema verifica o `api_id` para impedir uma segunda importação do mesmo filme. A quantidade de cópias é informada pelo usuário.

## 7. Funcionalidades implementadas

### Diretores

- Cadastro, listagem, consulta por ID, atualização e remoção.
- Impede nomes duplicados e remoção de diretor que possua filmes vinculados.

### Filmes

- Cadastro manual, listagem, consulta por ID, busca por título, atualização e remoção.
- Vínculo obrigatório com diretor existente.
- Controle de título, ano, duração, nota, total de cópias e cópias disponíveis.
- Impede remover filme com locação ativa.

### Clientes

- Cadastro, listagem, consulta por ID, atualização e remoção.
- Validação de nome, e-mail e telefone; e-mail único.
- Impede remover cliente com locação ativa.

### Locações e devoluções

- Registro de locação com data da operação e data prevista para devolução.
- Validação de filme, cliente, cópias disponíveis e limite de três locações ativas por cliente.
- Devolução encerra a locação e devolve uma cópia ao acervo.
- Consulta de todas as locações ou somente das ativas.

### Importação da API

- Lista os títulos disponibilizados pela Studio Ghibli API.
- Permite selecionar um filme e informar a quantidade de cópias.
- Converte os campos numéricos da API e vincula o diretor.
- Bloqueia duplicidade e trata falha de conexão, timeout e HTTP 404.

## 8. Arquitetura e estrutura de pastas

A aplicação segue arquitetura em camadas. O fluxo principal é: Menu → Controller → Service → Repository e/ou Client → dados em memória/API.

```text
movieshelf-cli/
├── database/
│   ├── diagrama-der.dot
│   ├── diagrama-der.png
│   └── script.sql
├── src/
│   ├── clients/
│   │   └── GhibliApiClient.ts
│   ├── controllers/
│   │   ├── ClienteController.ts
│   │   ├── DiretorController.ts
│   │   ├── FilmeController.ts
│   │   ├── ImportacaoController.ts
│   │   ├── LocacaoController.ts
│   │   └── MainController.ts
│   ├── data/
│   │   └── seed.ts
│   ├── errors/
│   │   └── ErrosAplicacao.ts
│   ├── menus/
│   │   └── menuPrincipal.ts
│   ├── models/
│   │   ├── Cliente.ts
│   │   ├── Diretor.ts
│   │   ├── Filme.ts
│   │   ├── GhibliFilmResponse.ts
│   │   └── Locacao.ts
│   ├── repositories/
│   │   ├── ClienteRepository.ts
│   │   ├── DiretorRepository.ts
│   │   ├── FilmeRepository.ts
│   │   └── LocacaoRepository.ts
│   ├── services/
│   │   ├── ClienteService.ts
│   │   ├── DiretorService.ts
│   │   ├── FilmeService.ts
│   │   ├── ImportacaoService.ts
│   │   └── LocacaoService.ts
│   ├── utils/
│   │   ├── ConsoleIO.ts
│   │   └── entrada.ts
│   └── main.ts
├── .gitignore
├── package.json
├── README.md
└── tsconfig.json
```

### Responsabilidade das camadas

- **Main:** instancia dependências, carrega o seed e inicia o menu.
- **Menus:** apresenta as opções de navegação.
- **Controllers:** conversa com o usuário pelo terminal e aciona os Services.
- **Services:** aplica validações e regras de negócio.
- **Repositories:** centraliza a inserção, consulta, atualização e remoção em `Map` em memória.
- **Clients:** concentra as requisições HTTP para a Studio Ghibli API.
- **Models:** representa as entidades e o contrato da API por classes e interfaces.
- **Errors:** reúne erros personalizados.
- **Utils:** concentra entrada, validações e formatação reutilizáveis.
- **Database:** contém o DER e o SQL independente da aplicação.

## 9. Métodos de array e TypeScript

O código utiliza os métodos de array em operações reais:

- `map`: transforma os filmes da API em resumos para exibição.
- `filter`: seleciona somente as locações ativas.
- `find`: localiza registros por identificador ou nome.
- `some`: verifica a existência de filme já importado e vínculos ativos.
- `reduce`: soma as cópias disponíveis do acervo.

Também são utilizados interfaces, classes, construtores, atributos tipados, modificadores de acesso, parâmetros e retornos tipados, além de métodos assíncronos com `Promise`.

## 10. Tratamento de erros

As classes personalizadas implementadas em `src/errors/ErrosAplicacao.ts` são:

- `RegistroNaoEncontradoError`;
- `ValidacaoError`;
- `FilmeIndisponivelError`;
- `ApiError`;
- `DuplicidadeError`.

Os Controllers utilizam `try/catch` para apresentar mensagens ao usuário e retornar ao menu sem encerrar inesperadamente a aplicação.

## 11. Roteiro e registro de testes manuais

Execute e registre os testes abaixo antes da entrega. A coluna **Resultado obtido** deve ser preenchida com o resultado observado na sua execução; não marque como aprovado sem realizar o teste.

| Nº | Ação executada | Resultado esperado | Resultado obtido |
|---:|---|---|---|
| 1 | Listar diretores ao iniciar | Exibir os diretores carregados no seed | Pendente de execução |
| 2 | Cadastrar diretor com nome já existente | Exibir mensagem de duplicidade e manter o sistema ativo | Pendente de execução |
| 3 | Consultar filme com ID inexistente | Exibir `RegistroNaoEncontradoError` de forma amigável | Pendente de execução |
| 4 | Importar um filme da API e tentar importá-lo novamente | Na segunda tentativa, bloquear a duplicidade pelo `api_id` | Pendente de execução |
| 5 | Registrar locação de filme com cópias disponíveis | Criar locação e reduzir as cópias disponíveis em uma unidade | Pendente de execução |
| 6 | Tentar locar filme sem cópias disponíveis | Impedir a operação e exibir mensagem de indisponibilidade | Pendente de execução |
| 7 | Registrar devolução de locação ativa | Encerrar a locação e aumentar as cópias disponíveis em uma unidade | Pendente de execução |
| 8 | Tentar registrar a quarta locação ativa para o mesmo cliente | Impedir a operação pelo limite de três locações | Pendente de execução |
| 9 | Tentar importar filme sem conexão com a internet | Exibir mensagem da API e manter a aplicação em execução | Pendente de execução |

## 12. Versionamento com Git/GitHub

O enunciado solicita as branches `main`, `develop`, `feat/diretores`, `feat/filmes`, `feat/clientes`, `feat/locacoes`, `feat/integracao-api`, `feat/banco-dados` e `docs/readme`, com commits semânticos e integração das funcionalidades em `develop` antes da versão final em `main`.

Fluxo recomendado para continuar o versionamento:

```bash
git checkout develop
git checkout -b feat/nome-da-funcionalidade
# implemente e valide a funcionalidade
git add .
git commit -m "feat: descreve a funcionalidade"
git checkout develop
git merge --no-ff feat/nome-da-funcionalidade
```

Após revisar e validar todos os itens, crie um repositório público vazio no GitHub e conecte-o ao projeto:

```bash
git remote add origin URL_DO_REPOSITORIO
git checkout main
git merge --no-ff develop
git push -u origin main
git push --all origin
```

Sugestões de mensagens: `feat: implementa cadastro de clientes`, `fix: corrige validação de cópias`, `refactor: separa regras de locação`, `docs: atualiza instruções de execução`.

## 13. Roteiro sugerido para o vídeo (5 a 10 minutos)

1. Apresente o nome MovieShelf CLI, o objetivo e seu nome.
2. Mostre a estrutura de pastas e explique brevemente as camadas.
3. Apresente o DER e execute `database/script.sql` no PostgreSQL; mostre as tabelas e os relatórios.
4. Execute `npm run dev` e demonstre cadastros/listagens de diretores, filmes e clientes.
5. Mostre a listagem da API e importe um filme.
6. Registre uma locação, consulte as locações e faça uma devolução.
7. Demonstre pelo menos três erros tratados (duplicidade, filme indisponível e registro inexistente, por exemplo).
8. Finalize comentando desafios, aprendizados e melhorias futuras.

## 14. Observações finais

- Todos os dados de execução da CLI são voláteis e ficam em memória.
- O banco PostgreSQL é modelado e executado separadamente, sem conexão com a CLI.
- A disponibilidade da importação depende do acesso à Studio Ghibli API.
- Antes de publicar, preencha o nome do(a) estudante, execute os testes, registre os resultados reais, valide o SQL no PostgreSQL e grave o vídeo de demonstração.
