const tagId = import.meta.env.CALLIX_CONTENTSQUARE_TAG_ID;

/** Sem tag ID (ex.: rodando local sem conta na Contentsquare), o app segue sem heatmaps. */
export const contentsquareEnabled = Boolean(
  tagId && /^[a-f0-9]+$/i.test(tagId),
);

// Equivale ao snippet do painel: <script defer src="https://t.contentsquare.net/uxa/<TAG_ID>.js">
if (contentsquareEnabled) {
  const script = document.createElement('script');
  script.src = `https://t.contentsquare.net/uxa/${tagId}.js`;
  script.async = true;
  document.head.appendChild(script);
}
