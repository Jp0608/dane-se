// Tudo que é da marca e muda com o tempo: sabores, produtos, perguntas e links.
// Dados copiados de daneseoficial.com.br em dezembro de 2026. Mudou o preço na loja, mude aqui.
export const LOJA = 'https://daneseoficial.com.br';
const p = (h) => `${LOJA}/products/${h}`;

export const SABORES = [
  { id: 'original', nome: 'Original', linhas: ['Original'], kcal: 8, cafeina: 111, fundo: '#1662be', letra: '#ffffff', tampa: 'clara', pacote: '6 latas', preco: 'R$ 59,40', link: p('dane-se-energy-drink-original-lata-350ml-c-06un'), frase: 'O começo da confusão. Azul, prata e zero paciência.' },
  { id: 'manga', nome: 'Manga Tropical', linhas: ['Manga', 'Tropical'], kcal: 7, cafeina: 105, fundo: '#f77a12', letra: '#141314', tampa: 'clara', pacote: '12 latas', preco: 'R$ 99,99', link: p('pack-energetico-manga-12-uni'), frase: 'Férias que cabem na mão, em plena terça-feira.' },
  { id: 'melancia', nome: 'Melancia', linhas: ['Melancia'], kcal: 6, cafeina: 105, fundo: '#f00e7c', letra: '#141314', tampa: 'clara', pacote: '12 latas', preco: 'R$ 99,99', link: p('pack-energetico-melancia-12-uni'), frase: 'Refrescante e escandalosa. Exatamente nessa ordem.' },
  { id: 'limao', nome: 'Limão', linhas: ['Limão'], kcal: 4, cafeina: 111, fundo: '#30a84e', letra: '#141314', tampa: 'escura', pacote: '12 latas', preco: 'R$ 99,99', link: p('dane-se-energy-drink-limao-lata-350ml-c-12un'), frase: 'Azedo com quem merece. Só 4 calorias na lata.' },
  { id: 'maca', nome: 'Maçã Verde', linhas: ['Maçã', 'Verde'], kcal: 10, cafeina: 111, fundo: '#b4c822', letra: '#141314', tampa: 'escura', pacote: '12 latas', preco: 'R$ 99,99', esgotado: true, link: p('dane-se-energy-drink-maca-verde-lata-350ml-c-12un'), frase: 'A maçã que nenhuma professora vai ganhar.' },
];

// a grade da loja, na ordem em que aparece. latas: quais fotos entram no cartão
export const PRODUTOS = [
  { id: 'exp', nome: 'Kit Experimentação', texto: '8 latas, duas de cada: melancia, manga, limão e maçã verde.', preco: 'R$ 71,99', de: 'R$ 79,99', latas: ['manga', 'melancia', 'limao', 'maca'], fundo: '#f1efec', letra: '#141314', link: p('kit-dane-se-energy-drink-experimentacao-lata-350ml-c-8un') },
  { id: 'black', nome: 'Kit Black', texto: '6 latas com os cinco sabores. O Original vem em dobro.', preco: 'R$ 59,40', latas: ['maca', 'manga', 'original', 'melancia', 'limao'], fundo: '#262427', letra: '#ffffff', link: p('kit-dane-se-energy-drink-black-lata-350ml-c-6un') },
  { id: 'mel12', nome: 'Melancia', texto: '12 latas', preco: 'R$ 99,99', de: 'R$ 142,80', latas: ['melancia'], fundo: '#f00e7c', letra: '#141314', link: p('pack-energetico-melancia-12-uni') },
  { id: 'man12', nome: 'Manga Tropical', texto: '12 latas', preco: 'R$ 99,99', de: 'R$ 142,80', latas: ['manga'], fundo: '#f77a12', letra: '#141314', link: p('pack-energetico-manga-12-uni') },
  { id: 'lim12', nome: 'Limão', texto: '12 latas', preco: 'R$ 99,99', de: 'R$ 142,80', latas: ['limao'], fundo: '#30a84e', letra: '#141314', link: p('dane-se-energy-drink-limao-lata-350ml-c-12un') },
  { id: 'ori6', nome: 'Original', texto: '6 latas', preco: 'R$ 59,40', latas: ['original'], fundo: '#1662be', letra: '#ffffff', link: p('dane-se-energy-drink-original-lata-350ml-c-06un') },
];
export const LISTA = [
  { nome: 'Melancia, 24 latas', preco: 'R$ 191,99', de: 'R$ 237,60', link: p('combo-energetico-melancia-24-uni') },
  { nome: 'Manga Tropical, 24 latas', preco: 'R$ 191,99', de: 'R$ 285,60', link: p('combo-energetico-manga-24-uni') },
  { nome: 'Maçã Verde, 12 latas', preco: 'Esgotado', link: p('dane-se-energy-drink-maca-verde-lata-350ml-c-12un') },
];

export const PERGUNTAS = [
  ['Tem açúcar?', 'Não. Nenhum dos energéticos tem adição de açúcar, e a lata inteira fica entre 4 e 10 calorias.'],
  ['De onde vem a cafeína?', 'Do guaraná. São 105 mg por lata na Melancia e na Manga Tropical, e 111 mg no Original, no Limão e na Maçã Verde.'],
  ['É vegano?', 'É. Os energéticos são veganos, sem glúten, com aromas e corantes naturais.'],
  ['Entrega onde?', 'No Brasil inteiro. O pedido é preparado em 1 a 2 dias úteis e você recebe o código de rastreio quando ele sai.'],
  ['Como eu pago?', 'Com cartão de crédito ou Pix, direto na loja.'],
  ['Chegou amassado. E agora?', 'Escreva para <a href="mailto:atendimento@daneseoficial.com.br">atendimento@daneseoficial.com.br</a> e a gente resolve com troca ou reembolso.'],
];

// o que as pessoas mais mandam embora (os botões do "Manda um dane-se")
export const MOTIVOS = ['Segunda-feira', 'Reunião às 18h', 'Trânsito', 'Boleto', 'Grupo da família', 'Dieta da moda'];
