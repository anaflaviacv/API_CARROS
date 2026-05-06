# Documentacao do Projeto APIcarros

## Visao geral

Este projeto e uma API backend em Node.js com TypeScript para cadastro e busca de carros. A aplicacao usa Fastify como servidor HTTP, Zod para validacao de dados, Drizzle ORM para acesso ao PostgreSQL, dotenv para variaveis de ambiente e OpenAI para interpretar buscas em linguagem natural.

Funcionalidades atuais:

- Cadastro de carros.
- Busca de carros por mensagem em linguagem natural usando OpenAI.
- Filtro em banco por marca, modelo e versao.
- Endpoint simples de teste/health check.

## Tecnologias principais

- **Node.js + TypeScript**: base da aplicacao.
- **Fastify**: framework HTTP usado para registrar rotas e responder requisicoes.
- **@fastify/cors**: habilita CORS.
- **Zod**: valida dados de entrada e gera tipos TypeScript por inferencia.
- **Drizzle ORM**: camada tipada de acesso ao PostgreSQL.
- **pg**: driver PostgreSQL usado pelo Drizzle.
- **drizzle-kit**: ferramenta para gerar migracoes a partir dos schemas.
- **OpenAI SDK**: usado para transformar texto livre do usuario em filtros estruturados de busca.
- **dotenv**: carrega variaveis de ambiente.
- **tsx**: executa o projeto em desenvolvimento com suporte a TypeScript.

## Estrutura de pastas

```text
src/
  app.ts
  server.ts
  config/
    env.ts
  db/
    client.ts
    migrations/
      0000_useful_inertia.sql
      meta/
    schema/
      cars.ts
      index.ts
  modules/
    cars/
      cars.controller.ts
      cars.repository.ts
      cars.route.ts
      cars.schema.ts
      cars.service.ts
      search/
        ai-search-agent-service.ts
        search-query-builder.ts
```

Arquivos da raiz:

- `package.json`: declara scripts, dependencias e metadados.
- `tsconfig.json`: configura a compilacao TypeScript.
- `drizzle.config.ts`: configura o Drizzle Kit.
- `.env`: arquivo local com variaveis de ambiente. Nao deve ter valores sensiveis documentados.
- `projeto.md`: esta documentacao.

## Scripts

```json
{
  "dev": "tsx watch src/server.ts",
  "build": "tsc -p tsconfig.json"
}
```

- `npm run dev`: inicia a API em modo desenvolvimento com watch.
- `npm run build`: compila o projeto TypeScript.

## Inicializacao da aplicacao

O ponto de entrada e `src/server.ts`.

Fluxo:

1. Importa `buildApp` de `src/app.ts`.
2. Importa `env` de `src/config/env.ts`.
3. Monta a instancia Fastify.
4. Inicia o servidor usando `env.PORT`.
5. Usa `host: "0.0.0.0"`, permitindo conexoes externas ao localhost.
6. Em caso de erro na inicializacao, registra no logger e encerra o processo.

```ts
await app.listen({ port: env.PORT, host: "0.0.0.0" });
```

## Montagem do Fastify

O arquivo `src/app.ts` cria e configura a aplicacao HTTP.

Responsabilidades:

- Criar a instancia Fastify com `logger: true`.
- Registrar CORS com `origin: true`.
- Registrar `GET /teste`.
- Registrar as rotas do modulo de carros.

```ts
await app.register(cors, { origin: true });
app.register(carsRoutes);
```

Observacao: `origin: true` e pratico para desenvolvimento, mas em producao normalmente deve ser restringido para dominios conhecidos.

## Rotas atuais

### GET /teste

Endpoint simples para verificar se a aplicacao esta respondendo.

Resposta:

```json
{
  "status": true,
  "message": "Hello World"
}
```

### POST /cars

Cadastra um carro no banco de dados.

Corpo esperado:

```json
{
  "brand": "Toyota",
  "model": "Corolla",
  "version": "XEi 2.0",
  "year": 2024,
  "price": 165000,
  "fuel": "Flex",
  "transmission": "Automatico",
  "mileage": 12000,
  "imageUrl": "https://example.com/corolla.jpg"
}
```

Validacao atual:

- `brand`: string obrigatoria.
- `model`: string obrigatoria.
- `version`: string obrigatoria.
- `year`: numero inteiro, minimo `1950`.
- `price`: numero positivo.
- `fuel`: string obrigatoria.
- `transmission`: string obrigatoria.
- `mileage`: numero inteiro, minimo `0`.
- `imageUrl`: string opcional, URL valida, maximo `2048` caracteres.

Resposta esperada:

```json
{
  "id": "uuid-gerado-pelo-banco",
  "brand": "Toyota",
  "model": "Corolla",
  "version": "XEi 2.0",
  "year": 2024,
  "price": "165000.00",
  "fuel": "Flex",
  "transmission": "Automatico",
  "mileage": 12000,
  "imageUrl": "https://example.com/corolla.jpg",
  "createdAt": "data-gerada-pelo-banco",
  "updatedAt": "data-gerada-pelo-banco"
}
```

Status atual retornado pelo controller: `200 OK`.

### POST /cars/search

Busca carros usando uma mensagem em linguagem natural. A mensagem e enviada para a OpenAI, que deve chamar a ferramenta interna `buscar_carros` com filtros estruturados. Depois disso, a API consulta o banco usando os filtros gerados.

Corpo esperado:

```json
{
  "search": "tem algum Corolla 2.0?"
}
```

Validacao atual:

- `search`: string obrigatoria, minimo 1 caractere.

Resposta esperada:

```json
{
  "items": [
    {
      "id": "uuid",
      "brand": "Toyota",
      "model": "Corolla",
      "version": "XEi 2.0",
      "year": 2024,
      "price": "165000.00",
      "fuel": "Flex",
      "transmission": "Automatico",
      "mileage": 12000,
      "imageUrl": "https://example.com/corolla.jpg",
      "createdAt": "data",
      "updatedAt": "data"
    }
  ],
  "reply": "Encontramos 1 carro(s) que correspondem aos criterios de busca."
}
```

Quando nenhum carro e encontrado, o campo `reply` retorna:

```text
Nao encontramos carros que correspondam aos criterios de busca.
```

## Configuracao de ambiente

O arquivo `src/config/env.ts` carrega variaveis com `dotenv/config` e valida tudo com Zod.

Variaveis:

- `NODE_ENV`: `development`, `production` ou `test`. Padrao: `development`.
- `PORT`: numero inteiro maior ou igual a 1. Padrao: `3333`.
- `DATABASE_URL`: string obrigatoria.
- `OPENAI_API_KEY`: string obrigatoria.
- `OPENAI_MODEL`: string obrigatoria. Padrao: `gpt-4o-mini`.

Se a validacao falhar, o processo imprime os erros e encerra:

```ts
process.exit(1);
```

## Banco de dados

### Cliente

O arquivo `src/db/client.ts` cria:

- um `Pool` do pacote `pg` usando `env.DATABASE_URL`;
- uma instancia `db` do Drizzle com os schemas exportados por `src/db/schema/index.ts`.

```ts
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});
```

### Tabela cars

Schema definido em `src/db/schema/cars.ts`.

Campos:

- `id`: UUID, chave primaria, gerado automaticamente.
- `brand`: marca, `varchar(80)`, obrigatorio.
- `model`: modelo, `varchar(120)`, obrigatorio.
- `version`: versao, `varchar(120)`, opcional no banco.
- `year`: ano, inteiro, obrigatorio.
- `price`: preco, `numeric(12, 2)`, obrigatorio.
- `fuel`: combustivel, `varchar(30)`, opcional no banco.
- `transmission`: cambio/transmissao, `varchar(30)`, opcional no banco.
- `mileage`: quilometragem, inteiro, opcional no banco.
- `imageUrl`: URL da imagem, coluna `image_url`, `varchar(2048)`, opcional no banco.
- `createdAt`: timestamp com timezone, padrao `now()`, obrigatorio.
- `updatedAt`: timestamp com timezone, padrao `now()`, obrigatorio.

### Migracoes

A migracao inicial esta em `src/db/migrations/0000_useful_inertia.sql` e cria a tabela `cars`.

O Drizzle Kit esta configurado em `drizzle.config.ts`:

```ts
export default defineConfig({
  out: "./src/db/migrations",
  schema: "./src/db/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

## Modulo de carros

O modulo `src/modules/cars` segue esta separacao:

```text
Route -> Controller -> Service -> Repository -> Database
```

Para a busca com IA, existe uma extensao do fluxo:

```text
Route -> Controller -> Service -> AiSearchAgentService -> Repository -> Database
```

### cars.route.ts

Registra as rotas do modulo e instancia as dependencias manualmente:

```ts
const repository = new CarsRepository();
const searchAgentService = new AiSearchAgentService(repository);
const service = new CarsService(repository, searchAgentService);
const controller = new CarsController(service);
```

Rotas registradas:

```ts
app.post("/cars", controller.createCar);
app.post("/cars/search", controller.searchCars);
```

### cars.controller.ts

Responsabilidades:

- Validar o corpo de `POST /cars` com `createCarSchema`.
- Validar o corpo de `POST /cars/search` com `searchRequestSchema`.
- Chamar o service correspondente.
- Responder com status `200`.

### cars.schema.ts

Schemas atuais:

- `createCarSchema`: contrato do cadastro de carros.
- `searchRequestSchema`: contrato do endpoint de busca por texto.
- `filtersSchema`: contrato interno dos filtros de busca.

Tipos exportados:

- `CreateCarInput`
- `SearchCarsRequestInput`
- `SearchFilters`

O `filtersSchema` aceita hoje:

- `brand`
- `model`
- `version`

### cars.service.ts

Orquestra os casos de uso.

- `createCar(input)`: delega a criacao para `CarsRepository`.
- `searchCars(input)`: envia `input.search` para `AiSearchAgentService`.

### cars.repository.ts

Camada que acessa o banco.

Metodos:

- `createCar(data)`: insere um carro e retorna o registro criado.
- `filterCars({ filters })`: monta filtros de busca e retorna os carros ordenados por `createdAt` decrescente.

No cadastro, `price` e convertido com `toFixed(2)` antes de ser enviado ao banco.

```ts
price: data.price.toFixed(2)
```

## Busca por IA

### ai-search-agent-service.ts

O arquivo `src/modules/cars/search/ai-search-agent-service.ts` integra a OpenAI ao fluxo de busca.

Responsabilidades:

- Receber a mensagem do usuario.
- Enviar a mensagem para `chat.completions.create`.
- Forcar o uso de uma ferramenta chamada `buscar_carros`.
- Converter os argumentos da ferramenta para filtros internos.
- Chamar `CarsRepository.filterCars`.
- Retornar `{ items, reply }`.

Ferramenta interna:

```text
buscar_carros
```

Argumentos esperados pela ferramenta:

- `marca`: convertido para `brand`.
- `nome`: convertido para `model`.
- `versao`: convertido para `version`.

Exemplos de mensagens que a IA deve interpretar:

- `"tem bmw?"` -> `{ "brand": "BMW" }`
- `"tem gol 1.4?"` -> `{ "model": "Gol", "version": "1.4" }`
- `"mostre tudo"` -> filtros vazios.

Observacao: o prompt menciona ano e quilometragem (`ano`, `ano_min`, `ano_max`, `km_min`, `km_max`), mas o schema real da ferramenta e o `SearchFilters` atual ainda aceitam somente marca, modelo e versao.

### search-query-builder.ts

O arquivo `src/modules/cars/search/search-query-builder.ts` monta a parte `where` da query.

Filtros previstos:

- `brand`: usa `ilike(cars.brand, "%valor%")`.
- `model`: usa `ilike(cars.model, "%valor%")`.
- `version`: usa `ilike(cars.version, "%valor%")`.

A busca foi desenhada para ser case-insensitive e parcial.

## Fluxo completo do POST /cars/search

1. O cliente envia `POST /cars/search` com `{ "search": "..." }`.
2. O controller valida o corpo com `searchRequestSchema`.
3. O service chama `AiSearchAgentService.run(search)`.
4. O agente envia a mensagem para a OpenAI.
5. A OpenAI deve chamar a ferramenta `buscar_carros`.
6. O backend converte `marca`, `nome` e `versao` para `brand`, `model` e `version`.
7. O repository chama `filterCars`.
8. O query builder monta os filtros.
9. O Drizzle consulta a tabela `cars`.
10. A API retorna os itens e uma resposta textual natural.

## Arquitetura

### Camada HTTP

Arquivos:

- `src/app.ts`
- `src/server.ts`
- `src/modules/cars/cars.route.ts`
- `src/modules/cars/cars.controller.ts`

### Camada de aplicacao

Arquivo:

- `src/modules/cars/cars.service.ts`

### Camada de busca com IA

Arquivos:

- `src/modules/cars/search/ai-search-agent-service.ts`
- `src/modules/cars/search/search-query-builder.ts`

### Camada de persistencia

Arquivos:

- `src/db/client.ts`
- `src/db/schema/cars.ts`
- `src/modules/cars/cars.repository.ts`

### Camada de configuracao

Arquivos:

- `src/config/env.ts`
- `drizzle.config.ts`
- `tsconfig.json`
- `package.json`

## Padroes usados

### Injecao manual de dependencias

As dependencias do modulo de carros sao criadas manualmente em `cars.route.ts`.

Vantagens:

- Mantem o controller sem acesso direto ao banco.
- Facilita evoluir regras no service.
- Deixa a integracao com IA isolada em um servico proprio.

### Schema-first para validacao

O Zod define contratos de entrada e tambem gera os tipos TypeScript.

### Repository pattern

O acesso ao banco fica concentrado no repository.

### Modularizacao por dominio

Tudo que pertence a carros fica em `src/modules/cars`.

## Pontos de atencao

- `POST /cars` retorna `200 OK`; para criacao de recurso, `201 Created` costuma ser mais adequado.
- `POST /cars/search` depende de `OPENAI_API_KEY` e `OPENAI_MODEL`.
- O client OpenAI em `AiSearchAgentService` usa `process.env.OPENAI_API_KEY` diretamente, enquanto o restante da aplicacao usa `env`. Seria mais consistente usar `env.OPENAI_API_KEY`.
- O prompt da busca cita filtros de ano e quilometragem, mas o schema real da ferramenta aceita somente `marca`, `nome` e `versao`.
- O objeto da ferramenta tem `addionalProperties`; o nome correto em JSON Schema seria `additionalProperties`.
- O arquivo `ai-search-agent-service.ts` possui imports aparentemente nao usados: `number` de `zod` e `ca` de `zod/locales`.
- O arquivo `search-query-builder.ts` parece estar com a condicao invertida: quando existem filtros, ele retorna `{}`; quando nao existem filtros, ele tenta montar `where`. Isso pode fazer a busca ignorar marca/modelo/versao.
- `version`, `fuel`, `transmission` e `mileage` sao opcionais no banco, mas obrigatorios na API de cadastro.
- `imageUrl` e opcional na API, mas o repository salva string vazia quando nao vem.
- `updatedAt` tem `defaultNow()` na criacao, mas ainda nao existe logica para atualizacao automatica.
- Nao ha handler global explicito para erros de validacao Zod.
- Nao existem testes automatizados configurados no momento.

## Como evoluir a arquitetura

Para adicionar novas funcionalidades mantendo o padrao atual:

1. Criar ou atualizar schema Drizzle em `src/db/schema`.
2. Gerar migracao com Drizzle Kit.
3. Criar ou atualizar modulo em `src/modules/<recurso>`.
4. Adicionar schema Zod para contratos de entrada.
5. Adicionar metodos no repository para queries.
6. Adicionar regras no service.
7. Adicionar metodos no controller.
8. Registrar rotas no arquivo `<recurso>.route.ts`.
9. Registrar o modulo em `src/app.ts`, se for um novo recurso.

Para evoluir a busca de carros:

1. Expandir `filtersSchema` com `year`, `yearMin`, `yearMax`, `mileageMin` e `mileageMax`.
2. Expandir o JSON Schema da ferramenta `buscar_carros`.
3. Atualizar `toolJasonToFilters` para mapear os novos argumentos.
4. Atualizar `buildSearchQueryParts` para aplicar os novos filtros.
5. Cobrir a conversao e as queries com testes.
