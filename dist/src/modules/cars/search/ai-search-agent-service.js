import OpenAI from "openai";
import { env } from "../../../config/env.js";
import z, { number } from "zod";
import { ca } from "zod/locales";
const TOOL_NAME = "buscar_carros";
const toolArgsSchema = z.object({
    marca: z.string().trim().min(1).optional(),
    nome: z.string().trim().min(1).optional(),
    versao: z.string().trim().min(1).optional(),
});
const BUSCAR_CARROS_TOOL = {
    type: "function",
    function: {
        name: TOOL_NAME,
        description: "Consulta o catálogo por critérios. Preencha tudo o que a pergunta deixar claro. `marca` = fabricante (BMW, Fiat). `nome` = modelo (Gol, T-Cross). `versao` = motor/trim (1.4, Comfortline). `ano` = ano-modelo exato (use só um: `ano` OU `ano_min`/`ano_max`, não misture). `ano_min`/`ano_max` = faixa ('de 2018 a 2020', 'a partir de 2019'). `km_min`/`km_max` = quilometragem em km inteiros ('50 mil km' → km_max: 50000; 'acima de 100 mil' → km_min: 100000). Ex.: {'marca':'BMW'}; {'nome':'Gol','versao':'1.4'}; {'ano':2020}; {'ano_min':2018,'ano_max':2020}; {'km_max':50000}. Use {} só para pedidos genéricos sem marca, modelo, versão, ano nem km (ex.: 'mostre tudo').",
        parameters: {
            type: "object",
            addionalProperties: false,
            properties: {
                marca: {
                    type: "string",
                    description: "Fabricante quanto citado, inclusive sozinho, ex: 'tem bmw?' →  'BMW' }",
                },
                nome: {
                    type: "string",
                    description: "Modelo quanto citado, inclusive sozinho, ex: 'tem gol?' →  'Gol' }",
                },
                versao: {
                    type: "string",
                    description: "Versão quanto citada, inclusive sozinha, ex: 'tem 1.4?' →  '1.4' }",
                },
            },
        },
    },
};
function naturalReply(itemCount) {
    if (itemCount === 0) {
        return "Não encontramos carros que correspondam aos critérios de busca.";
    }
    return `Encontramos ${itemCount} carro(s) que correspondem aos critérios de busca.`;
}
function toolJasonToFilters(raw) {
    try {
        const parsed = toolArgsSchema.safeParse(JSON.parse(raw));
        if (!parsed.success) {
            return {};
        }
        const { marca, nome, versao } = parsed.data;
        return {
            ...(marca ? { brand: marca } : {}),
            ...(nome ? { model: nome } : {}),
            ...(versao ? { version: versao } : {}),
        };
    }
    catch {
        return {};
    }
}
export class AiSearchAgentService {
    repository;
    client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
    constructor(repository) {
        this.repository = repository;
    }
    async run(userMessage) {
        console.log("Messagem recebida do usuario:", userMessage);
        const completion = await this.client.chat.completions.create({
            model: env.OPENAI_MODEL,
            temperature: 0,
            messages: [
                {
                    role: "system",
                    content: "Assistente de catálogo de veículos (português). Chame buscar_carros exatamente uma vez. Preencha `marca` se citar fabricante; `nome` para modelo; `versao` para motor/trim; `ano` para um ano-modelo exato (não misture com ano_min/ano_max); `ano_min` e/ou `ano_max` para intervalos de ano; `km_min` e/ou `km_max` para quilometragem em km inteiros (ex.: 50 mil → 50000). Combine campos quando fizer sentido. Só use argumentos vazios {} se a mensagem for genérica (listar tudo) sem nenhum desses critérios.",
                },
                { role: "user", content: userMessage },
            ],
            tools: [BUSCAR_CARROS_TOOL],
            tool_choice: "required",
        });
        const toolCall = completion.choices[0]?.message.tool_calls ?? [];
        const call = toolCall.find((c) => c.type === "function" && c.function.name === TOOL_NAME);
        const filters = call ? toolJasonToFilters(call.function.arguments) : {};
        const { items } = await this.repository.filterCars({ filters });
        return { items, reply: naturalReply(items.length) };
    }
}
//# sourceMappingURL=ai-search-agent-service.js.map