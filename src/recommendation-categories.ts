export const recommendationKinds = ['Movie', 'Book', 'Web Novel', 'Comic', 'Webcomic', 'Article', 'Substack', 'Reel', 'YouTube', 'Series', 'Music', 'Podcast', 'Game', 'Documentary', 'Website', 'App'] as const;
type RecommendationKind = typeof recommendationKinds[number];

export interface RecommendationCategory {
  id: string;
  label: string;
  kinds: readonly RecommendationKind[];
  cover: string;
}

function unsplashCover(photoId: string) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1000&q=78`;
}

export const recommendationCategories: readonly RecommendationCategory[] = [
  { id: 'movies', label: 'Movies', kinds: ['Movie'], cover: unsplashCover('1643753072748-cac34c448e3f') },
  { id: 'series', label: 'Series', kinds: ['Series'], cover: unsplashCover('1721902022295-0f032925abb5') },
  { id: 'youtube', label: 'YouTube', kinds: ['YouTube'], cover: unsplashCover('1672194243504-6ec07f599b17') },
  { id: 'music', label: 'Music', kinds: ['Music'], cover: unsplashCover('1505740420928-5e560c06d30e') },
  { id: 'podcasts', label: 'Podcasts', kinds: ['Podcast'], cover: unsplashCover('1714351438822-0f6112b02682') },
  { id: 'reels', label: 'Reels', kinds: ['Reel'], cover: unsplashCover('1539694023178-80dde47136c1') },
  { id: 'books', label: 'Books & Web Novels', kinds: ['Book', 'Web Novel'], cover: unsplashCover('1741795821996-a0369f5e825e') },
  { id: 'comics', label: 'Comics & Webcomics', kinds: ['Comic', 'Webcomic'], cover: unsplashCover('1634828221818-503587f33d02') },
  { id: 'articles', label: 'Articles', kinds: ['Article', 'Substack'], cover: unsplashCover('1631611114026-8df828ba1ab2') },
  { id: 'games', label: 'Games', kinds: ['Game'], cover: unsplashCover('1580464360012-948b4fe5ddc2') },
  { id: 'documentaries', label: 'Documentaries', kinds: ['Documentary'], cover: unsplashCover('1579856663721-7e5b98ee47c2') },
  { id: 'websites', label: 'Websites & Apps', kinds: ['Website', 'App'], cover: unsplashCover('1711540846696-9389ab66377e') }
];

export function recommendationCategory(kind: RecommendationKind) {
  return recommendationCategories.find((category) => category.kinds.includes(kind));
}

export function categoryHref(category: RecommendationCategory) {
  return `/recommendations/category/${category.id}/`;
}
