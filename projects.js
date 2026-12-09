function photo(name, alt) {
  return { src: `media/${name}.webp`, thumbnail: `media/${name}-thumb.webp`, alt };
}

export const projects = [
  {
    id: 'low-light', title: 'After Dark', category: 'photo', type: 'Portrait series',
    cover: 'media/low-light-wide.webp', position: '50% 44%',
    images: [
      photo('low-light-wide', 'A shadowed portrait with warm rim light and raised arms'),
      photo('low-light-profile', 'A side-lit portrait in profile'),
      photo('low-light-seated', 'A seated portrait in denim with warm shadows'),
      photo('low-light-close', 'A close portrait with a hand held to the face')
    ]
  },
  {
    id: 'house-beyond', title: 'The House Beyond', category: 'design', type: 'Movie poster concept',
    cover: 'media/house-beyond-thumb.webp', position: '50% 14%', artwork: true,
    images: [photo('house-beyond', 'A horror poster with blue light pouring through an open doorway')]
  },
  { id: 'dj-vibes', title: 'DJ Vibes', category: 'motion', type: 'Event reel', cover: 'media/dj-vibes-stage.webp', position: '50% 43%' },
  {
    id: 'old-oak', title: 'Brand', category: 'photo', type: 'Product photography',
    cover: 'media/old-oak-detail-thumb.webp',
    images: [
      photo('old-oak-detail', 'Close-up of an Old Oak bottle label beside an amber drink'),
      photo('old-oak-still-life', 'Old Oak bottle and a glass in a warmly lit tabletop still life')
    ]
  },
  {
    id: 'turbo-harvested', title: 'Turbo Harvested', category: 'design', type: 'Launch graphics',
    cover: 'media/turbo-harvested-thumb.webp', artwork: true,
    images: [photo('turbo-harvested', 'Two side-by-side launch graphics for green apple and plum blueberry drinks')]
  },
  { id: 'product-film', title: 'Product Film', category: 'motion', type: 'Promotional video', position: '50% 48%' },
  {
    id: 'black-panther-study', title: 'Black Panther', category: 'design', type: 'Fan poster concept',
    cover: 'media/black-panther-study-thumb.webp', artwork: true,
    images: [photo('black-panther-study', 'A concept poster featuring a Black Panther suit and gold lettering')]
  },
  {
    id: 'zap-sneakers', title: 'ZAP Sneakers', category: 'design', type: 'Promotional poster',
    cover: 'media/zap-sneakers-thumb.webp', artwork: true,
    images: [photo('zap-sneakers', 'A red sneaker against a black and red sale poster')]
  },
  {
    id: 'camera-study', title: 'The Gear', category: 'photo', type: 'Camera & lenses',
    cover: 'media/camera-at-sunset-thumb.webp',
    gear: ['Sony α7 IV', 'Sony FE 24–70mm F2.8 GM II', 'Tamron 28–75mm F/2.8 Di III VXD G2'],
    images: [
      photo('camera-at-sunset', 'A hand holding a camera against a golden sunset'),
      photo('camera-handheld', 'A camera with a sunset visible on its rear display'),
      photo('camera-and-lens', 'A camera body and zoom lens resting on patterned fabric')
    ]
  },
  {
    id: 'birthday-21', title: 'A 21st Birthday', category: 'photo', type: 'Event photography',
    cover: 'media/birthday-21-portrait-thumb.webp',
    images: [
      photo('birthday-21-portrait', 'A birthday portrait with silver 21 balloons and a blue cake'),
      photo('birthday-21-toast', 'Guests raise blue drinks above a birthday cake'),
      photo('birthday-21-cake', 'A blue birthday cake on a decorative stand'),
      photo('birthday-21-topper', 'Gold 21 toppers and silver disco balls on the cake'),
      photo('birthday-21-table', 'A birthday cake and a bottle on a gold-speckled table')
    ]
  },
  {
    id: 'waterfall-series', title: 'Into the Green', category: 'photo', type: 'Lifestyle photography',
    cover: 'media/waterfall-thumb.webp',
    images: [
      photo('waterfall', 'A person stands on rocks beside a waterfall in the forest'),
      photo('forest-portrait', 'A person in a yellow shirt and headphones sits among forest rocks')
    ]
  },
  { id: 'cinematic-reel', title: 'Spider-Man', category: 'motion', type: 'Cinematic fan edit', cover: 'media/spider-man-first-frame.webp' },
  {
    id: 'sunlit-portrait', title: 'Daylight Portrait', category: 'photo', type: 'Portrait photography',
    cover: 'media/sunlit-portrait-thumb.webp',
    images: [
      photo('sunlit-portrait', 'A seated person with sunglasses and light denim against a textured wall'),
      photo('daylight-car-window', 'A person wearing sunglasses leans toward the open window of a white car'),
      photo('daylight-beside-car', 'A person in light denim sits on a concrete ledge beside a white car')
    ]
  },
  { id: 'podcast', title: 'Podcast Edit', category: 'motion', type: 'Podcast' },
  {
    id: 'birthday-pink', title: 'A Birthday in Pink', category: 'photo', type: 'Event photography',
    cover: 'media/birthday-pink-cake-thumb.webp',
    images: [
      photo('birthday-pink-cake', 'A pink cake with music-themed decorations and a lit candle'),
      photo('birthday-pink-portrait', 'A birthday portrait behind a pink cake and a lavender backdrop')
    ]
  },
  { id: 'richest-2026', title: 'The Richest People in the World', category: 'motion', type: 'Social edit · 2026' },
  { id: 'bruce-lee', title: 'What If You Were Raised by Bruce Lee?', category: 'motion', type: 'Short-form edit', cover: 'media/bruce-lee-first-frame.webp', artwork: true }
];
