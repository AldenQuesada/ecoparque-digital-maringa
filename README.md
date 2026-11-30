# Ecoparque Digital Maringá

Proposta cidadã independente para um data center sustentável ao lado do aeroporto de Maringá. Não é documento da Prefeitura de Maringá, da Maringá Data e Tecnologia nem de nenhum investidor.

Site: https://aldenquesada.github.io/ecoparque-digital-maringa/

| Página | O que tem |
|---|---|
| [Início](https://aldenquesada.github.io/ecoparque-digital-maringa/) | A proposta em 2 minutos: casos de fora contra as garantias, visita em 8 paradas com imagens do mapa 3D, crescimento em etapas, dinheiro e Maringá Gera |
| [Mapa 3D](https://aldenquesada.github.io/ecoparque-digital-maringa/mapa.html) | O terreno estimado, as proteções, os planos de ruído, energia e água, simuladores, comparação com casos reais, plano de crescimento e a aba Maringá Gera |
| [Documento da live](https://aldenquesada.github.io/ecoparque-digital-maringa/documento.html) | Cada crítica com a resposta, os números, o exemplo de fora e o que Maringá aplica; a estratégia (Brasil e UEM); fontes |
| [Estudo econômico](https://aldenquesada.github.io/ecoparque-digital-maringa/estudo.html) | Quanto Maringá ganha com o data center, em reais |
| [Painel público](https://aldenquesada.github.io/ecoparque-digital-maringa/painel.html) | Protótipo com dados simulados do painel ao vivo |
| [Autocrítica](https://aldenquesada.github.io/ecoparque-digital-maringa/autocritica.html) | A proposta revisada como faria um crítico bem informado |
| [Apresentação](https://aldenquesada.github.io/ecoparque-digital-maringa/live.html) | 17 slides para a live; `live.html#notas` abre as notas de quem apresenta, que andam junto com os slides |
| [Marca e materiais](https://aldenquesada.github.io/ecoparque-digital-maringa/marca.html) | Símbolo, cores, letras e imagens prontas para baixar |

## Como atualizar

As páginas do mapa, do estudo e da autocrítica nascem nos artefatos do Claude, e o documento nasce no Claude Docs. As cópias ficam em `_fontes/`; as páginas de início, painel, apresentação e marca são escritas direto em `_fontes/<pagina>/corpo.html`. Hoje `_fontes/` é a fonte da verdade do site: os artefatos do mapa, do estudo e da autocrítica no Claude ficaram na versão anterior.

- `node build/montar.js` gera o site na raiz: troca os links entre as páginas, desenha os gráficos do documento, põe a barra de navegação, as prévias de compartilhamento e a camada de layout do mapa (`build/camada-mapa.css`: só o mapa e o Comparar usam a largura toda).
- `node build/capturar.js` tira as imagens do mapa 3D em cada parada do tour (`img/tour/`, fora do git); as escolhidas vão para `img/historia/` em WebP.
- `node build/materiais.js` gera os posts, o story, a capa da live e o símbolo em `marca/` (mesmo texto da página de início).
- `node build/og.js` gera as imagens de prévia do WhatsApp (`og/`) e o ícone do celular.

Abas do mapa com endereço próprio: `mapa.html#comparar`, `mapa.html#plano`, `mapa.html#maringa-gera`. Links antigos para a raiz com essas marcas vão para o mapa.

Depois é só fazer commit e push.
