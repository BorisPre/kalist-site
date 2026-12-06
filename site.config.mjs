// Everything that changes when the site moves (own domain) or the app goes live.
export default {
  // Public address, without a trailing slash. Back to GitHub's address: 'https://borispre.github.io/kalist-site' and basePath '/kalist-site'.
  // An own domain also writes docs/CNAME at build time.
  siteUrl: 'https://kalist.fr',
  basePath: '',
  out: 'docs',
  defaultLang: 'fr',
  // Store pages, empty until the app is published. The buttons switch from "coming soon" to "download" by themselves.
  stores: { googlePlay: '', appStore: '' },
  // Google Search Console › HTML tag verification: paste the content="…" value here.
  // IndexNow (Bing, Yandex…): public key, served as /<key>.txt by the build. `npm run indexnow` sends changed pages.
  indexNowKey: '6025e531af955fedf41cf1138e73449e',
  googleSiteVerification: 'cPLIB4TgHCZYfot05AmqXGCK6n7qOlc94ZWebAOGtj8',
  email: 'kalist.support@gmail.com',
  publisher: 'Boris Prempain — EI',
  // The KALIST app project, for `npm run sync` (data, animations, legal pages).
  appPath: '../KALIST'
};
