const kacis = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
/** Ortak şablondan bir sayfanın HTML'ini üretir. */
export function sayfaHtml(sablon, ad, sayfa) {
  return sablon.replaceAll('%SAYFA%', ad).replaceAll('%BASLIK%', kacis(sayfa.baslik)).replaceAll('%ACIKLAMA%', kacis(sayfa.aciklama)).replaceAll('%YOGUNLUK%', ad.startsWith('rehber') ? 'comfortable' : 'compact')
}
