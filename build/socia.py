# Correção de conceito (30/11): a Maringá Data e Tecnologia é sócia minoritária, com até R$ 20 milhões
# em quatro anos (Lei municipal 12.281/2026), e a prefeitura prevê veto nas decisões estratégicas.
GMC20 = 'https://gmconline.com.br/noticias/politica/maringa-data-e-tecnologia-empresa-publica-de-r-20-milhoes-sera-constituida-nesta-segunda-feira-9/'
GMCVETO = 'https://gmconline.com.br/noticias/cidade/data-center-em-maringa-veja-o-que-a-cidade-exigira-dos-investidores/'
POST29 = 'https://maringapost.com.br/2026/09/29/camara-aprova-projetos-de-lei-para-empresa-publica-administrar-data-center-em-maringa/'

def edita(f, trocas, refs_apos=None, refs_html=''):
    s = open(f, encoding='utf-8').read()
    for a, b in trocas:
        assert s.count(a) == 1, (f, a[:70], s.count(a))
        s = s.replace(a, b)
    if refs_apos:
        assert s.count(refs_apos) == 1, (f, 'refs')
        s = s.replace(refs_apos, refs_apos + refs_html)
    open(f, 'w', encoding='utf-8').write(s)
    print('ok', f)

def sup(url, n):
    return f'<sup class="ref"><a href="{url}" target="_blank" rel="noopener">{n}</a></sup>'

# ---------- mapa ----------
edita('_fontes/mapa/index.html', [
 ('<li><b>Acordo de sócios</b> com veto ambiental da Maringá Data e Tecnologia por escrito.</li>',
  f'<li><b>A cidade é sócia, com veto:</b> a Maringá Data e Tecnologia entra como sócia minoritária, com até R$ 20 milhões em quatro anos, e a prefeitura prevê direito de veto nas decisões estratégicas{sup(GMC20,57)}{sup(GMCVETO,58)}. O acordo de acionistas põe por escrito que o veto vale para ruído, água, energia e cada degrau de crescimento.</li>'),
], '</a> <span class="src">· Ecoparque Digital Maringá, 29/11/2026</span></li>',
 f'\n        <li id="r57"><a href="{GMC20}" target="_blank" rel="noopener">Maringá Data e Tecnologia: empresa pública de R$ 20 milhões</a> <span class="src">· GMC Online</span></li>'
 f'\n        <li id="r58"><a href="{GMCVETO}" target="_blank" rel="noopener">Data center em Maringá: o que a cidade exigirá dos investidores</a> <span class="src">· GMC Online</span></li>')

# ---------- autocrítica ----------
edita('_fontes/autocritica/index.html', [
 ('<tr><td>R$ 10 milhões públicos sem estudo aberto</td><td>Falta mostrar retorno esperado, governança, poder de veto por escrito e cláusula de saída.</td><td class="num"><a href="#r1">[1]</a> <a href="#r4">[4]</a></td></tr>',
  '<tr><td>Até R$ 20 milhões públicos sem estudo aberto</td><td>A estatal entra como sócia minoritária, com até R$ 20 milhões em quatro anos, e a prefeitura prevê veto nas decisões estratégicas. Falta publicar o estudo de viabilidade, o retorno esperado, o texto do veto e a cláusula de saída.</td><td class="num"><a href="#r1">[1]</a> <a href="#r4">[4]</a> <a href="#r29">[29]</a> <a href="#r30">[30]</a></td></tr>'),
 ('<small>Crítica aos R$ 10 milhões<sup class="ref"><a href="#r1">1</a></sup><sup class="ref"><a href="#r4">4</a></sup>',
  '<small>Crítica aos até R$ 20 milhões da estatal<sup class="ref"><a href="#r1">1</a></sup><sup class="ref"><a href="#r4">4</a></sup><sup class="ref"><a href="#r29">29</a></sup>'),
 ('<p>A participação pública pode fazer sentido se der à cidade poder de veto e parte do resultado. Isso precisa estar escrito e publicado.</p><p class="cond"><b>Condição:</b> estudo de viabilidade aberto, acordo de sócios com veto ambiental e cláusula de devolução.</p>',
  '<p>A Maringá Data e Tecnologia entra como sócia minoritária, com até R$ 20 milhões em quatro anos, e a prefeitura prevê direito de veto nas decisões estratégicas<sup class="ref"><a href="#r30">30</a></sup>. É isso que dá à cidade voz dentro do negócio. Falta escrever e publicar o que o veto cobre e quanto do resultado volta para a cidade.</p><p class="cond"><b>Condição:</b> estudo de viabilidade aberto, acordo de acionistas com veto que cubra ruído, água, energia e cada degrau de crescimento, e cláusula de devolução.</p>'),
], '<span class="src">· Banda B, 27/11/2026</span></li>',
 f'\n        <li id="r29"><a href="{GMC20}" target="_blank" rel="noopener">Maringá Data e Tecnologia: empresa pública de R$ 20 milhões</a> <span class="src">· GMC Online</span></li>'
 f'\n        <li id="r30"><a href="{GMCVETO}" target="_blank" rel="noopener">Data center em Maringá: o que a cidade exigirá dos investidores</a> <span class="src">· GMC Online</span></li>')

# ---------- estudo ----------
edita('_fontes/estudo/index.html', [
 ('<td>Não. Vai para os sócios. A prefeitura só recebe se for sócia ou se houver contrapartida</td>',
  '<td>Só em parte. Vai para os sócios, e a Maringá Data e Tecnologia é sócia minoritária: recebe na proporção que o acordo de acionistas definir, ainda não publicada</td>'),
 ('<b>Comparação útil:</b> a lei que criou a estatal prevê R$ 10 milhões para o projeto técnico<sup class="ref"><a href="#f17">17</a></sup>. Com a contrapartida de 1% no modelo B, esse dinheiro volta em 1 a 2 anos. No modelo A, em 8 a 10 anos, e por isso a contrapartida precisa ser maior se o negócio for só aluguel de espaço.',
  '<b>Comparação útil:</b> a lei que criou a estatal (Lei municipal 12.281/2026) permite à prefeitura aportar até R$ 20 milhões em quatro anos, com R$ 10 milhões para o projeto técnico<sup class="ref"><a href="#f17">17</a></sup><sup class="ref"><a href="#f20">20</a></sup>. Só com a contrapartida de 1%, os R$ 20 milhões voltam em 2 a 4 anos no modelo B e em 15 a 20 anos no modelo A. A parte do lucro que cabe à estatal como sócia vem por cima disso, e por isso a proporção precisa estar escrita no acordo de acionistas. Se o negócio for só aluguel de espaço, a contrapartida precisa ser maior.'),
], '<span class="src">· consulta de referência</span></li>',
 f'\n        <li id="f20"><a href="{GMC20}" target="_blank" rel="noopener">Maringá Data e Tecnologia: empresa pública de R$ 20 milhões</a> <span class="src">· GMC Online</span></li>')
