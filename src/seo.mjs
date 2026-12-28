// Words for search engines and for people who cannot see the pictures: image alt texts, captions, video names,
// and the labels of the platform links. One rule: describe what the picture shows, with the exercise's real name.
// Muscles come from data/movements.json, so an alt text can never disagree with the page.
const list = values => values.map(v => v.toLowerCase()).join(', ');
export const SEO = {
  fr: {
    hero: ({ name, muscles }) => `${name} : position clé de l’exercice en dessin anatomique, muscles travaillés : ${list(muscles)}`,
    card: ({ name, level }) => `${name}, exercice de calisthenics niveau ${level.toLowerCase()}, dessin anatomique`,
    appShot: 'Fiche d’exercice dans l’application de calisthenics KALIST : animation, muscles travaillés et technique',
    caption: name => `Voir la fiche : ${name}`,
    clip: name => `${name} : l’exercice en animation`,
    clipText: ({ name, muscles, cue }) => `Démonstration animée de l’exercice ${name}. Muscles travaillés : ${list(muscles)}. ${cue}`,
    articles: 'Articles sur cet exercice', trail: 'Fil d’Ariane', follow: 'KALIST sur toutes les plateformes',
    videos: { eyebrow: 'Vidéos', title: 'KALIST en vidéo', of: name => `${name} en vidéo`, inFrench: '', play: 'Lire la vidéo', watch: 'Voir sur YouTube', note: 'La vidéo se charge depuis YouTube quand vous appuyez sur lecture.' }
  },
  en: {
    hero: ({ name, muscles }) => `${name}: key position of the exercise, anatomical drawing, muscles worked: ${list(muscles)}`,
    card: ({ name, level }) => `${name}, ${level.toLowerCase()} calisthenics exercise, anatomical drawing`,
    appShot: 'Exercise page in the KALIST calisthenics app: animation, muscles worked and technique',
    caption: name => `See the exercise: ${name}`,
    clip: name => `${name}: animated exercise demonstration`,
    clipText: ({ name, muscles, cue }) => `Animated demonstration of the ${name} exercise. Muscles worked: ${list(muscles)}. ${cue}`,
    articles: 'Articles about this exercise', trail: 'Breadcrumb', follow: 'KALIST on every platform',
    videos: { eyebrow: 'Videos', title: 'KALIST on video', of: name => `${name} on video`, inFrench: 'Video in French.', play: 'Play the video', watch: 'Watch on YouTube', note: 'The video loads from YouTube when you press play.' }
  },
  es: {
    hero: ({ name, muscles }) => `${name}: posición clave del ejercicio en dibujo anatómico, músculos trabajados: ${list(muscles)}`,
    card: ({ name, level }) => `${name}, ejercicio de calistenia de nivel ${level.toLowerCase()}, dibujo anatómico`,
    appShot: 'Ficha de ejercicio en la app de calistenia KALIST: animación, músculos trabajados y técnica',
    caption: name => `Ver la ficha: ${name}`,
    clip: name => `${name}: el ejercicio animado`,
    clipText: ({ name, muscles, cue }) => `Demostración animada del ejercicio ${name}. Músculos trabajados: ${list(muscles)}. ${cue}`,
    articles: 'Artículos sobre este ejercicio', trail: 'Ruta de navegación', follow: 'KALIST en todas las plataformas',
    videos: { eyebrow: 'Vídeos', title: 'KALIST en vídeo', of: name => `${name} en vídeo`, inFrench: 'Vídeo en francés.', play: 'Reproducir el vídeo', watch: 'Ver en YouTube', note: 'El vídeo se carga desde YouTube cuando pulsas reproducir.' }
  },
  de: {
    // German nouns keep their capital letter.
    hero: ({ name, muscles }) => `${name}: Schlüsselposition der Übung als anatomische Zeichnung, beanspruchte Muskeln: ${muscles.join(', ')}`,
    card: ({ name, level }) => `${name}, Calisthenics-Übung, Niveau ${level}, anatomische Zeichnung`,
    appShot: 'Übungsseite in der Calisthenics-App KALIST: Animation, beanspruchte Muskeln und Technik',
    caption: name => `Übung ansehen: ${name}`,
    clip: name => `${name}: die Übung als Animation`,
    clipText: ({ name, muscles, cue }) => `Animierte Demonstration der Übung ${name}. Beanspruchte Muskeln: ${muscles.join(', ')}. ${cue}`,
    articles: 'Artikel zu dieser Übung', trail: 'Brotkrümelnavigation', follow: 'KALIST auf allen Plattformen',
    videos: { eyebrow: 'Videos', title: 'KALIST im Video', of: name => `${name} im Video`, inFrench: 'Video auf Französisch.', play: 'Video abspielen', watch: 'Auf YouTube ansehen', note: 'Das Video wird erst beim Abspielen von YouTube geladen.' }
  }
};
// Platform names as they are written by the platforms themselves. Order = order on the page.
export const PLATFORMS = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook', pinterest: 'Pinterest', x: 'X', linkedin: 'LinkedIn', threads: 'Threads' };
