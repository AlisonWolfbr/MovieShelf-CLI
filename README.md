MovieShelf CLI
Sistema de gerenciamento de uma pequena locadora de filmes, executado pelo terminal, desenvolvido em Node.js e TypeScript como projeto avaliativo do Módulo 01 - Desenvolvedor(a) Back End Node.
Importante: a aplicação mantém os dados em memória durante a execução. O banco PostgreSQL é um entregável independente para demonstrar modelagem, DDL, DML e consultas relacionais. A aplicação não se conecta ao PostgreSQL. A única comunicação externa da aplicação é com a Studio Ghibli API.

Estudante: Alison Luan Gomes

1. Objetivo
Construir uma aplicação CLI que permita administrar diretores, filmes, clientes e locações, incluindo devoluções e importação de filmes de uma API pública. O projeto também apresenta um modelo relacional para a locadora, implementado separadamente em PostgreSQL.

2. Tecnologias utilizadas
- Node.js 18 ou superior (recomendado Node.js 20 ou 22).
- TypeScript 5.
- fetch nativo do Node.js e async/await para integração HTTP.
- PostgreSQL para o projeto de banco de dados independente.
- Git e GitHub para versionamento.
Dependências de desenvolvimento: typescript, tsx e @types/node. Não há biblioteca externa necessária em tempo de execução.

3. Requisitos para execução
- Node.js 18 ou superior e npm.
- Acesso à internet para importar filmes da Studio Ghibli API.
- PostgreSQL instalado somente para executar o entregável database/script.sql.
Verifique as versões:
node --version
npm --version

4. Instalação e execução da aplicação
Clone o repositório e entre na pasta:
git clone URL_DO_REPOSITORIO
cd movieshelf-cli
npm install
Execute em modo de desenvolvimento:
npm run dev
Compile o TypeScript:
npm run build
Execute a versão compilada:
npm start
Valide os tipos sem gerar arquivos:
npm run check
Ao iniciar, a aplicação carrega o seed em memória e apresenta o menu principal. Os registros criados durante a execução são perdidos quando o processo é encerrado, conforme especificado no enunciado.

5. Banco de dados PostgreSQL
O DER e o script SQL estão na pasta database/:
- diagrama-der.png: diagrama Entidade-Relacionamento.
- diagrama-der.dot: fonte editável do diagrama Graphviz.
- script.sql: criação das tabelas, dados de exemplo, demonstrações de UPDATE/DELETE e relatórios SQL.
O script foi organizado em três seções: DDL, DML e consultas/relatórios. Para executá-lo em um banco vazio pelo psql:
createdb movieshelf
psql -d movieshelf -f database/script.sql
Também é possível abrir database/script.sql no pgAdmin ou DBeaver e executar o arquivo integralmente.
Entidades e relacionamentos
- Diretores (1:N) Filmes: um diretor pode estar associado a vários filmes; cada filme possui um diretor.
- Filmes (1:N) Locações: um filme pode aparecer em várias locações ao longo do tempo.
- Clientes (1:N) Locações: um cliente pode realizar várias locações.
As tabelas possuem PKs, FKs e restrições como NOT NULL, UNIQUE e CHECK. O campo filmes.api_id é único e aceita NULL, permitindo cadastrar manualmente filmes que não vieram da API.
Relatórios entregues no SQL
1. Filmes disponíveis para locação.
2. Filmes atualmente locados.
3. Quantidade de filmes por diretor.
4. Quantidade de locações por filme.
5. Clientes com locações ativas.
6. Três filmes com maior nota.
As consultas usam INNER JOIN, LEFT JOIN, GROUP BY, ORDER BY, LIMIT e funções de agregação.

6. API utilizada
Studio Ghibli API: https://ghibliapi.vercel.app

Endpoints utilizados:
- GET https://ghibliapi.vercel.app/films — lista os filmes disponíveis.
- GET https://ghibliapi.vercel.app/films/{id} — busca os dados de um filme pelo identificador.
A resposta externa é tipada pela interface GhibliFilmResponse. A camada Clients utiliza fetch, async/await, timeout de 10 segundos e converte respostas HTTP inválidas/falhas de comunicação em ApiError.

Na importação, a resposta é transformada em uma instância simplificada de Filme. O diretor é localizado pelo nome ou cadastrado automaticamente. O sistema verifica o api_id para impedir uma segunda importação do mesmo filme. A quantidade de cópias é informada pelo usuário.

7. Funcionalidades implementadas
Diretores
- Cadastro, listagem, consulta por ID, atualização e remoção.
- Impede nomes duplicados e remoção de diretor que possua filmes vinculados.
Filmes
- Cadastro manual, listagem, consulta por ID, busca por título, atualização e remoção.
- Vínculo obrigatório com diretor existente.
- Controle de título, ano, duração, nota, total de cópias e cópias disponíveis.
- Impede remover filme com locação ativa.
Clientes
- Cadastro, listagem, consulta por ID, atualização e remoção.
- Validação de nome, e-mail e telefone; e-mail único.
- Impede remover cliente com locação ativa.
Locações e devoluções
- Registro de locação com data da operação e data prevista para devolução.
- Validação de filme, cliente, cópias disponíveis e limite de três locações ativas por cliente.
- Devolução encerra a locação e devolve uma cópia ao acervo.
- Consulta de todas as locações ou somente das ativas.
Importação da API
- Lista os títulos disponibilizados pela Studio Ghibli API.
- Permite selecionar um filme e informar a quantidade de cópias.
- Converte os campos numéricos da API e vincula o diretor.
- Bloqueia duplicidade e trata falha de conexão, timeout e HTTP 404.

8. Arquitetura e estrutura de pastas
A aplicação segue arquitetura em camadas. O fluxo principal é: Menu → Controller → Service → Repository e/ou Client → dados em memória/API.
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
Responsabilidade das camadas
- Main: instancia dependências, carrega o seed e inicia o menu.
- Menus: apresenta as opções de navegação.
- Controllers: conversa com o usuário pelo terminal e aciona os Services.
- Services: aplica validações e regras de negócio.
- Repositories: centraliza a inserção, consulta, atualização e remoção em Map em memória.
- Clients: concentra as requisições HTTP para a Studio Ghibli API.
- Models: representa as entidades e o contrato da API por classes e interfaces.
- Errors: reúne erros personalizados.
- Utils: concentra entrada, validações e formatação reutilizáveis.
- Database: contém o DER e o SQL independente da aplicação.

9. Métodos de array e TypeScript
O código utiliza os métodos de array em operações reais:
- map: transforma os filmes da API em resumos para exibição.
- filter: seleciona somente as locações ativas.
- find: localiza registros por identificador ou nome.
- some: verifica a existência de filme já importado e vínculos ativos.
- reduce: soma as cópias disponíveis do acervo.
Também são utilizados interfaces, classes, construtores, atributos tipados, modificadores de acesso, parâmetros e retornos tipados, além de métodos assíncronos com Promise.

10. Tratamento de erros
As classes personalizadas implementadas em src/errors/ErrosAplicacao.ts são:
- RegistroNaoEncontradoError;
- ValidacaoError;
- FilmeIndisponivelError;
- ApiError;
- DuplicidadeError.
Os Controllers utilizam try/catch para apresentar mensagens ao usuário e retornar ao menu sem encerrar inesperadamente a aplicação.
11. Registro dos testes manuais e funcionais
Data da execução: 29/11/2026
Ambiente de validação: Node.js 22.16.0, npm 10.9.2, TypeScript 5.8.3 e terminal CLI.
Resultado geral: 9 cenários aprovados, 0 reprovados e 0 não executados.

Os cenários foram exercitados na aplicação compilada por meio de uma sessão de terminal com entradas controladas e verificações das regras de negócio implementadas nos Services e Repositories.
ID	Cenário / ação executada	Resultado esperado	Resultado obtido	Status
TM-01	Acessar Diretores > Listar.	Exibir os diretores carregados pelo seed.	Foram exibidos Hayao Miyazaki e Isao Takahata. A aplicação retornou ao menu e continuou disponível.	Aprovado
TM-02	Cadastrar o diretor Diretor QA Manual e tentar cadastrá-lo novamente.	Aceitar o primeiro cadastro e impedir o nome duplicado.	O primeiro cadastro foi realizado. A segunda tentativa foi bloqueada com mensagem de duplicidade, sem criar outro registro.	Aprovado
TM-03	Consultar um filme pelo ID inexistente 999999.	Informar que o registro não foi encontrado e manter a aplicação em execução.	Foi exibida a mensagem [ERRO] Filme não encontrado(a): 999999. e o sistema retornou ao menu de filmes.	Aprovado
TM-04	Importar o filme de teste Filme QA de API e repetir a importação do mesmo identificador.	Converter os campos numéricos, vincular/criar o diretor, importar o filme e bloquear duplicidade pelo api_id.	O filme foi importado com 2 cópias e o diretor foi criado automaticamente. A segunda tentativa foi bloqueada. A resposta HTTP foi simulada para validar o fluxo de integração de forma determinística.	Aprovado com simulação HTTP
TM-05	Registrar locação do filme ID 2 para o cliente ID 2, com devolução prevista para 06/12/2026.	Criar a locação e reduzir em uma unidade as cópias disponíveis.	A locação ID 2 foi registrada com sucesso.	Aprovado
TM-06	Cadastrar o filme de teste Filme QA sem estoque com uma cópia, locar essa cópia e tentar uma segunda locação.	Aceitar a primeira locação e recusar a segunda por falta de cópias.	Após a primeira locação, a nova tentativa exibiu a mensagem “Não há cópias disponíveis”.	Aprovado
TM-07	Registrar a devolução da locação ID 2 e consultar a situação.	Encerrar a locação e devolver uma cópia ao acervo.	Foi exibida a confirmação “Devolução registrada. A cópia voltou ao acervo.”. A locação ficou inativa e a quantidade disponível foi restaurada.	Aprovado
TM-08	Registrar três locações ativas para o cliente ID 4 e tentar uma quarta locação.	Permitir até três locações ativas por cliente e impedir a quarta.	As três primeiras locações foram aceitas. A quarta tentativa foi bloqueada com a mensagem “O cliente já atingiu o limite de 3 locações ativas”.	Aprovado
TM-09	Tentar listar/importar filmes da API em ambiente sem conectividade de saída para o serviço.	Informar a falha de comunicação e manter a aplicação em execução.	O controller exibiu a mensagem de falha de comunicação e retornou ao menu principal, sem encerrar o processo.	Aprovado


11.1. Verificações complementares
- A compilação TypeScript foi concluída com sucesso no ambiente de validação.
- A inicialização da versão compilada e o encerramento pelo menu principal foram verificados.
- As regras de negócio de cadastro, duplicidade, disponibilidade de cópias, limite de locações e devolução foram exercitadas.
- A aplicação mantém os dados em memória; portanto, registros criados nos testes deixam de existir quando o processo é encerrado.
11.2. Observações sobre a integração com a API
No ambiente utilizado para a validação, a chamada direta à Studio Ghibli API não teve conectividade de saída disponível. Por isso, o cenário positivo de importação (TM-04) utilizou uma resposta HTTP simulada para verificar o mapeamento dos dados, a criação automática do diretor e o bloqueio de duplicidade. O cenário TM-09 verificou o tratamento da falha de comunicação e a continuidade da aplicação.

Conclusão: os nove cenários descritos foram aprovados nas condições registradas. A principal ressalva é que o cenário positivo de importação foi validado com resposta HTTP simulada; a importação online real deve ser demonstrada no ambiente local com internet.
12. Versionamento com Git/GitHub
O enunciado solicita as branches main, develop, feat/diretores, feat/filmes, feat/clientes, feat/locacoes, feat/integracao-api, feat/banco-dados e docs/readme, com commits semânticos e integração das funcionalidades em develop antes da versão final em main.

Fluxo recomendado para continuar o versionamento:
git checkout develop
git checkout -b feat/nome-da-funcionalidade
# implemente e valide a funcionalidade
git add .
git commit -m "feat: descreve a funcionalidade"
git checkout develop
git merge --no-ff feat/nome-da-funcionalidade
Após revisar e validar todos os itens, crie um repositório público vazio no GitHub e conecte-o ao projeto:
git remote add origin URL_DO_REPOSITORIO
git checkout main
git merge --no-ff develop
git push -u origin main
git push --all origin
Sugestões de mensagens: feat: implementa cadastro de clientes, fix: corrige validação de cópias, refactor: separa regras de locação, docs: atualiza instruções de execução.
