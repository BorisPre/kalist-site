// Everything that changes when the site moves (own domain) or the app goes live.
// A push of several hundred files (new pictures for every movement) does not start the rebuild: GitHub reads only the first
// ones to decide. Push a small change of this file, of src/ or of content/ right after it.
// Last time: 2027-01-01, white and black studios for the 750 movements.
export default {
  // Public address, without a trailing slash. Back to GitHub's address: 'https://borispre.github.io/kalist-site' and basePath '/kalist-site'.
  // An own domain also writes docs/CNAME at build time.
  siteUrl: 'https://kalist.fr',
  basePath: '',
  out: 'docs',
  // Pages of the collection (weights, machines, straps, cardio…): 0 = none, a number = the most searched first, 'all' = the 620 movements.
  // Try them first: `npm run preview:build`, then `npm run preview` (folder preview/, never published).
  collectionPages: 'all',
  defaultLang: 'fr',
  // Store pages. Google Play is live (UTM-tagged for site attribution); appStore stays empty until iOS is published, so the site only says iOS is coming soon.
  stores: { googlePlay: 'https://play.google.com/store/apps/details?id=app.kalist.training&utm_source=kalist.fr&utm_medium=website&utm_campaign=google-play', appStore: '' },
  // Official accounts: full address of each profile, or '' when there is none. Filled ones appear at the bottom of every page and in
  // the structured data (sameAs), which tells Google they all belong to KALIST.
  social: {
    youtube: 'https://www.youtube.com/@kalistfitness',
    instagram: 'https://www.instagram.com/kalistfitness/',
    tiktok: 'https://www.tiktok.com/@kalistfitness5',
    facebook: 'https://www.facebook.com/kalistfitness/',
    pinterest: 'https://www.pinterest.com/kalistfitness/',
    x: 'https://x.com/kalistfitness',
    linkedin: 'https://www.linkedin.com/company/kalistfitness/',
    threads: ''
  },
  // Google Search Console › HTML tag verification: paste the content="…" value here.
  // IndexNow (Bing, Yandex…): public key, served as /<key>.txt by the build. `npm run indexnow` sends changed pages.
  indexNowKey: '6025e531af955fedf41cf1138e73449e',
  googleSiteVerification: 'cPLIB4TgHCZYfot05AmqXGCK6n7qOlc94ZWebAOGtj8',
  email: 'kalist.support@gmail.com',
  publisher: 'Boris Prempain — EI',
  // The KALIST app project, for `npm run sync` (data, animations, legal pages).
  appPath: '../KALIST'
};
