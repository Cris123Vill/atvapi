# Apenas um Show — Crachás do Parque

Aplicação web que lista e busca personagens de **Apenas um Show** (*Regular Show*) em tempo real. Os personagens são exibidos como crachás de funcionários do parque e podem ser favoritados ou visualizados em uma ficha detalhada.

## O que o projeto faz
- Carrega personagens a partir de dados públicos da Regular Show
- Lista os personagens com imagens, nomes e categorias
- Busca por nome ou ID
- Filtra por categoria
- Salva favoritos no navegador com `localStorage`
- Abre uma ficha detalhada em modal
- Exibe mensagens de carregamento e erro

## Fonte dos dados
Os dados são carregados pelo navegador por meio de `fetch` a partir do arquivo público JSON da [Regular Show API](https://github.com/oguzhan18/regularshow-api):

`https://raw.githubusercontent.com/oguzhan18/regularshow-api/main/src/data/characters.json`

Como o arquivo completo contém todos os personagens, o JavaScript cria a divisão por páginas e mantém os dados em cache durante o uso da página.

Os personagens **Mordecai** e **Rigby** são adicionados automaticamente ao resultado da fonte de dados, mantendo o total em **254 personagens** sem criar duplicatas.

| Recurso | Uso no projeto |
|---|---|
| Arquivo JSON com personagens | Lista todos os personagens |
| Campos `id`, `name`, `image`, `categories` e `info` | Monta os cards e o modal |
| Diretório público de imagens | Exibe as imagens dos personagens |

## Estrutura
```
index.html   → página principal
style.css    → estilos e responsividade
script.js    → chamadas, filtros, favoritos e modal
```

## Tecnologias
- HTML5 semântico
- CSS3 (Grid, Flexbox e variáveis CSS)
- JavaScript ES6+ (`fetch`, `async/await`, `Promise.all`, `localStorage`)

## Como executar
Abra o `index.html` em um navegador moderno ou publique a pasta na GitHub Pages.

## Respostas rápidas
1. **Página principal:** `index.html`
2. **Onde chama os dados:** em `script.js`, na seção de chamadas à API. `fetchCharactersData()` usa `fetch()` e `init()` inicia o carregamento.
3. **Fonte utilizada:** dados públicos da Regular Show API no GitHub.
4. **Função do projeto:** listar, pesquisar, filtrar e favoritar personagens de Apenas um Show, além de mostrar detalhes em um modal.

## Créditos
Apenas um Show / Regular Show pertence à Cartoon Network e J.G. Quintel. Dados fornecidos pela Regular Show API. Projeto desenvolvido para fins de estudo.
