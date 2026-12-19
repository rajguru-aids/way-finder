const DESTINATION_IMAGES = [
  {
    keywords: ['kyoto', 'japan', 'tokyo', 'osaka', 'nara', 'kanazawa', 'hakone', 'takayama'],
    src: '/images/kyoto.jpg',
    caption: 'Early morning cedar lanes before the first temple bells.',
  },
  {
    keywords: ['kerala', 'kochi', 'alleppey', 'alappuzha', 'munnar', 'kumarakom', 'wayanad', 'south india', 'backwater'],
    src: '/images/kerala.jpg',
    caption: 'Afternoon light settling across calm palm-lined canals.',
  },
  {
    keywords: ['jaipur', 'rajasthan', 'udaipur', 'jodhpur', 'jaisalmer', 'pushkar', 'agra', 'delhi', 'india palace'],
    src: '/images/jaipur.jpg',
    caption: 'Sandstone courtyards shaped for shade and slow afternoons.',
  },
  {
    keywords: ['goa', 'beach', 'coast', 'island', 'gokarna', 'pondicherry', 'bali', 'amalfi', 'greek', 'maldives', 'sri lanka', 'phuket'],
    src: '/images/goa.jpg',
    caption: 'Quiet southern coves along the Arabian Sea at dusk.',
  },
  {
    keywords: ['himalaya', 'ladakh', 'spiti', 'manali', 'dharamshala', 'shimla', 'rishikesh', 'nepal', 'bhutan', 'sikkim', 'darjeeling', 'kashmir', 'alps', 'swiss', 'mountain', 'patagonia'],
    src: '/images/himalayas.jpg',
    caption: 'High ridge mist clearing above stone terraces at sunrise.',
  },
  {
    keywords: ['lisbon', 'portugal', 'porto', 'europe', 'italy', 'france', 'spain', 'rome', 'florence', 'paris', 'barcelona', 'madrid', 'seville', 'prague', 'vienna', 'istanbul', 'athens', 'croatia', 'morocco'],
    src: '/images/lisbon.jpg',
    caption: 'Terracotta roofs sloping down toward the estuary in late sun.',
  },
];

const FALLBACK_IMAGES = [
  '/images/himalayas.jpg',
  '/images/lisbon.jpg',
  '/images/kerala.jpg',
  '/images/goa.jpg',
  '/images/jaipur.jpg',
  '/images/kyoto.jpg',
];

export function resolveDestinationImage(destination: string): {
  src: string;
  caption: string;
} {
  const lower = destination.toLowerCase();
  const matched = DESTINATION_IMAGES.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );
  if (matched) {
    return { src: matched.src, caption: matched.caption };
  }

  let hash = 0;
  for (let i = 0; i < destination.length; i += 1) {
    hash = (hash + destination.charCodeAt(i) * (i + 1)) % FALLBACK_IMAGES.length;
  }

  return {
    src: FALLBACK_IMAGES[hash],
    caption: `Editorial view inspired by ${destination}.`,
  };
}

export function formatCurrency(amount: number, currency: string): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toLocaleString('en-US')}`;
  }
}
