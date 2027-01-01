// Interface copy, French, English, Spanish and German. Page content lives in content/.
import movements from '../data/movements.json' with { type: 'json' };
const N = movements.length; // the bodyweight library of the site
const APP = { moves: 750, plans: 46 }; // what the app holds (1.20.0): change these two with each release
export const STRINGS = {
  fr: {
    locale: 'fr_FR', skip: 'Aller au contenu', menu: 'Menu', home: 'Accueil', toDark: 'Passer au design noir', toLight: 'Passer au design blanc',
    nav: { guides: 'Guides', exercises: 'Exercices', blog: 'Blog', app: 'L’application' },
    switchTo: 'English', switchLabel: 'Read this page in English',
    paths: { guides: '/guides/', exercises: '/exercices/', blog: '/blog/' },
    tagline: 'Application de calisthenics : programmes au poids du corps, parcours de figures et coach caméra sur l’appareil.',
    store: {
      soon: 'Bientôt sur iOS',
      notify: 'Être prévenu pour iOS',
      notifySubject: 'Prévenez-moi du lancement iOS de KALIST',
      googlePlay: 'Disponible sur Google Play', appStore: 'Télécharger sur l’App Store'
    },
    hero: {
      eyebrow: 'Application de calisthenics',
      title: 'L’app de calisthenics qui vous mène de la première pompe au front lever',
      lead: `Programmes au poids du corps, ${APP.moves} mouvements animés et un coach caméra qui compte vos répétitions directement sur votre téléphone.`,
      secondary: 'Voir les guides de progression',
      alt: 'Athlète de calisthenics KALIST en rendu 3D, debout de face, short vert citron'
    },
    stats: [[String(APP.moves), 'mouvements animés'], [String(APP.plans), 'programmes'], ['7', 'parcours de figures'], ['5', 'langues']],
    features: {
      eyebrow: 'Ce que fait KALIST', title: 'Tout pour progresser au poids du corps',
      items: [
        ['Le Parcours', 'Six mondes, de Beginner à Expert. Chaque étape fixe un objectif clair : répétitions, série, maintien ou maîtrise. Réussissez-la pour débloquer la suivante.'],
        [`${APP.moves} mouvements animés`, 'Chaque variante a son animation anatomique, ses muscles, ses repères techniques et ses erreurs à éviter. Du gainage au front lever.'],
        [`${APP.plans} programmes`, 'Du débutant au niveau avancé, au poids du corps ou en salle, en cycles de six semaines : échauffement, séries, fourchettes de répétitions et repos. La cible monte quand vous êtes prêt.'],
        ['Un coach caméra privé', 'Posez le téléphone : le coach suit vos articulations, compte les répétitions complètes et mesure vos maintiens. Aucune image ne quitte l’appareil.']
      ]
    },
    shots: {
      eyebrow: 'Dans l’application', title: 'Pensée pour le téléphone, au parc comme à la maison',
      items: [['parcours', 'Le Parcours, de Beginner à Expert'], ['mouvement', 'Une fiche par mouvement, avec son animation'], ['coach', 'Le coach caméra, sur l’appareil']]
    },
    guidesBlock: { eyebrow: 'Guides de progression', title: 'Apprenez les figures de la calisthenics', lead: 'De la première pompe au front lever : quatorze guides complets, avec chaque étape animée, l’objectif à atteindre et le moment de passer à la suivante.', all: 'Tous les guides', more: 'D’autres progressions', moreLead: 'Trois figures de force, expliquées pas à pas dans le blog.' },
    live: { eyebrow: 'Modèles 3D', title: 'Tournez autour de chaque mouvement', lead: `Les ${APP.moves} mouvements ont leur modèle 3D animé. Regardez le geste de face, de profil ou de dos : les muscles qui travaillent sont en rouge.`, pick: 'Choisir un mouvement', on: 'Tourner en 3D', wait: 'Préparation de la 3D…', off: 'Quitter la 3D', tip: 'Faites glisser pour tourner autour de l’athlète.', fail: 'La 3D ne fonctionne pas sur cet appareil.' },
    libraryBlock: { eyebrow: 'Bibliothèque', title: `${N} exercices au poids du corps, du débutant à l’avancé`, lead: 'Pompes, tractions, dips, gainage, jambes, anneaux et figures statiques : chaque mouvement est animé, avec ses muscles et ses repères.', cta: 'Voir tous les exercices' },
    blogBlock: { eyebrow: 'Blog', title: 'Conseils pour bien démarrer', all: 'Tous les articles' },
    privacy: { eyebrow: 'Vie privée', title: 'Votre entraînement reste sur votre téléphone', lead: 'Pas de compte à créer, pas de publicité, pas de pistage. L’analyse vidéo se fait sur l’appareil, vos séances et vos vidéos y restent. Vous exportez une sauvegarde quand vous le souhaitez.' },
    faqTitle: 'Questions fréquentes',
    faq: [
      ['Qu’est-ce que la calisthenics ?', 'La calisthenics (ou callisthénie) est l’entraînement au poids du corps : pompes, tractions, dips, squats, gainage, puis des figures comme le muscle-up, le handstand, le front lever ou la planche. Elle se pratique avec peu de matériel, au parc de street workout comme à la maison.'],
      ['KALIST est-elle gratuite ?', 'Oui. La version gratuite comprend toute la bibliothèque de mouvements, le suivi des séances, le Parcours, quatre programmes et trois analyses caméra par mois. KALIST Premium, en abonnement, débloque les 46 programmes, la création de séances et les analyses sans limite.'],
      ['Faut-il du matériel ?', 'Non pour commencer : de nombreux mouvements se font sans matériel. Une barre de traction, des barres parallèles (parallettes) ou des anneaux ouvrent ensuite les figures de tirage et d’équilibre. Chaque fiche indique le matériel utile.'],
      ['Mes vidéos sont-elles envoyées sur internet ?', 'Non. Le coach analyse l’image de la caméra directement sur votre téléphone. Les vidéos ne sont enregistrées que si vous l’activez, et elles ne quittent l’appareil que si vous les partagez vous-même.'],
      ['Où télécharger KALIST ?', 'KALIST est disponible sur Google Play pour Android. La version iOS arrive bientôt. Une question : kalist.support@gmail.com.']
    ],
    finalCta: { title: 'Prêt à passer à la figure suivante ?', lead: 'KALIST est disponible sur Google Play, iOS bientôt. Gratuit, en français, anglais, espagnol, allemand et chinois.' },
    guide: { eyebrow: 'Guide de progression', steps: 'étapes', step: 'Étape', target: 'Objectif', muscles: 'Muscles', read: 'min de lecture', updated: 'Mis à jour le', toc: 'Sommaire', related: 'Autres guides', inApp: 'Ce parcours est dans KALIST', inAppLead: 'Suivez chaque étape avec son animation, enregistrez vos séries et laissez le coach caméra compter vos répétitions.', animation: 'Animation', seeGuide: 'Voir le guide' },
    exercise: {
      eyebrow: 'Exercice', see: 'Voir la fiche', steps: 'Exécution pas à pas', muscles: 'Muscles travaillés', mistakes: 'Erreurs fréquentes', safety: 'Sécurité :',
      musclesLead: 'Les muscles principaux sollicités par cet exercice :',
      coach: 'Ce que vérifie le coach caméra', coachLead: 'Dans KALIST, le coach suit vos articulations avec la caméra, directement sur le téléphone. Pour cet exercice, il applique ces repères.',
      progression: 'Progression', before: 'Étape précédente', after: 'Étape suivante', similar: 'Exercices proches',
      inPath: (link, i, n) => `Étape ${i} sur ${n} du parcours ${link}.`, inGuide: (link, i, n) => `Étape ${i} sur ${n} du guide ${link}.`,
      inApp: 'Cet exercice est dans KALIST', inAppLead: 'Retrouvez-le avec son animation et enregistrez vos séries dans vos séances.', inAppCoach: 'Retrouvez-le avec son animation, enregistrez vos séries et laissez le coach caméra vérifier votre exécution.',
      ids: { steps: 'execution', muscles: 'muscles', mistakes: 'erreurs', coach: 'coach', progression: 'progression' },
      titles: name => [`${name} : technique et muscles travaillés | KALIST`, `${name} : technique et muscles | KALIST`, `${name} : technique | KALIST`, `${name} | KALIST`],
      descriptions: ({ name, muscles, target, level }) => [
        `${name} : exécution pas à pas, muscles travaillés (${muscles}), erreurs fréquentes et objectif de ${target}.`,
        `${name} : exécution pas à pas, muscles travaillés (${muscles}) et erreurs fréquentes.`,
        `${name} : exécution pas à pas, muscles travaillés et erreurs fréquentes. Niveau ${level}.`]
    },
    library: { all: 'Tous', allLevels: 'Tous niveaux', count: 'mouvements', play: 'Lire l’animation', partOf: 'Dans le guide', target: 'Objectif', filters: 'Filtrer les exercices', category: 'Catégorie', level: 'Niveau' },
    reps: n => `3 × ${n} répétitions`, secs: n => `3 × ${n} s`,
    blog: { eyebrow: 'Blog calisthenics', read: 'Lire l’article', related: 'À lire aussi', all: 'Tous les articles', prev: 'Article précédent', next: 'Article suivant', navLabel: 'Article précédent et suivant' },
    crumbs: { guides: 'Guides', exercises: 'Exercices', blog: 'Blog' },
    footer: { site: 'Le site', legal: 'Informations', privacy: 'Confidentialité', terms: 'Conditions d’utilisation', notice: 'Mentions légales', support: 'Assistance', contact: 'Contact', rights: 'Tous droits réservés.' },
    health: 'Les conseils de ce site sont généraux et ne remplacent pas l’avis d’un médecin. Échauffez-vous, choisissez une variante adaptée et arrêtez en cas de douleur.',
    notFound: { title: 'Page introuvable', lead: 'Cette page n’existe pas ou a changé d’adresse.', back: 'Retour à l’accueil' },
    date: d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  },
  en: {
    locale: 'en_GB', skip: 'Skip to content', menu: 'Menu', home: 'Home', toDark: 'Switch to the black design', toLight: 'Switch to the white design',
    nav: { guides: 'Guides', exercises: 'Exercises', blog: 'Blog', app: 'The app' },
    switchTo: 'Français', switchLabel: 'Lire cette page en français',
    paths: { guides: '/en/guides/', exercises: '/en/exercises/', blog: '/en/blog/' },
    tagline: 'Calisthenics app: bodyweight programs, a skill journey and an on-device camera coach.',
    store: {
      soon: 'Coming soon to iOS',
      notify: 'Get notified for iOS',
      notifySubject: 'Let me know when KALIST launches on iOS',
      googlePlay: 'Available on Google Play', appStore: 'Download on the App Store'
    },
    hero: {
      eyebrow: 'Calisthenics app',
      title: 'The calisthenics app that takes you from your first push-up to the front lever',
      lead: `Bodyweight programs, ${APP.moves} animated movements and a camera coach that counts your reps right on your phone.`,
      secondary: 'Explore the progression guides',
      alt: 'KALIST calisthenics athlete as a 3D render, standing front view, lime shorts'
    },
    stats: [[String(APP.moves), 'animated movements'], [String(APP.plans), 'programs'], ['7', 'skill paths'], ['5', 'languages']],
    features: {
      eyebrow: 'What KALIST does', title: 'Everything you need to progress with bodyweight training',
      items: [
        ['The Journey', 'Six worlds from Beginner to Expert. Every step sets a clear goal: reps, a set, a hold or mastery. Clear it to unlock the next one.'],
        [`${APP.moves} animated movements`, 'Every variation has an anatomical animation, the muscles it works, technique cues and mistakes to avoid. From planks to the front lever.'],
        [`${APP.plans} programs`, 'From beginner to advanced, bodyweight or gym, in six-week cycles: warm-up, sets, rep ranges and rest. Your target rises when you are ready.'],
        ['A private camera coach', 'Set your phone down: the coach tracks your joints, counts full reps and times your holds. No image ever leaves the device.']
      ]
    },
    shots: {
      eyebrow: 'Inside the app', title: 'Built for your phone, at the park or at home',
      items: [['parcours', 'The Journey, from Beginner to Expert'], ['mouvement', 'One page per movement, with its animation'], ['coach', 'The camera coach, on the device']]
    },
    guidesBlock: { eyebrow: 'Progression guides', title: 'Learn the calisthenics skills', lead: 'From your first push-up to the front lever: fourteen complete guides, each step animated, with the goal to reach and when to move on.', all: 'All guides', more: 'More progressions', moreLead: 'Three strength skills, explained step by step on the blog.' },
    live: { eyebrow: '3D models', title: 'Turn around every movement', lead: `All ${APP.moves} movements have an animated 3D model. See the technique from the front, the side or the back: working muscles are shown in red.`, pick: 'Choose a movement', on: 'Turn in 3D', wait: 'Preparing 3D…', off: 'Leave 3D', tip: 'Drag to turn around the athlete.', fail: '3D does not work on this device.' },
    libraryBlock: { eyebrow: 'Library', title: `${N} bodyweight exercises, from beginner to advanced`, lead: 'Push-ups, pull-ups, dips, core, legs, rings and static holds: every movement is animated, with its muscles and cues.', cta: 'See all exercises' },
    blogBlock: { eyebrow: 'Blog', title: 'Advice to get started', all: 'All articles' },
    privacy: { eyebrow: 'Privacy', title: 'Your training stays on your phone', lead: 'No account to create, no ads, no tracking. Video analysis runs on the device, and your sessions and videos stay there. Export a backup whenever you like.' },
    faqTitle: 'Frequently asked questions',
    faq: [
      ['What is calisthenics?', 'Calisthenics is bodyweight training: push-ups, pull-ups, dips, squats and core work, then skills such as the muscle-up, handstand, front lever and planche. It needs little equipment and works at a street workout park or at home.'],
      ['Is KALIST free?', 'Yes. The free version includes the full movement library, workout tracking, the Journey, four programs and three camera analyses per month. KALIST Premium, a subscription, unlocks all 46 programs, custom workouts and unlimited analyses.'],
      ['Do I need equipment?', 'Not to start: many movements need nothing at all. A pull-up bar, parallettes or rings then open up the pulling and balance skills. Every exercise page lists the equipment it uses.'],
      ['Are my videos uploaded?', 'No. The coach analyses the camera image directly on your phone. Videos are only recorded if you turn recording on, and they only leave the device if you share them yourself.'],
      ['Where can I download KALIST?', 'KALIST is available on Google Play for Android. The iOS version is coming soon. Questions: kalist.support@gmail.com.']
    ],
    finalCta: { title: 'Ready for your next skill?', lead: 'KALIST is available on Google Play, with iOS coming soon. Free, in English, French, Spanish, German and Chinese.' },
    guide: { eyebrow: 'Progression guide', steps: 'steps', step: 'Step', target: 'Goal', muscles: 'Muscles', read: 'min read', updated: 'Updated', toc: 'Contents', related: 'More guides', inApp: 'This path is in KALIST', inAppLead: 'Follow every step with its animation, log your sets and let the camera coach count your reps.', animation: 'Animation', seeGuide: 'Read the guide' },
    exercise: {
      eyebrow: 'Exercise', see: 'See the exercise', steps: 'Step-by-step form', muscles: 'Muscles worked', mistakes: 'Common mistakes', safety: 'Safety:',
      musclesLead: 'The main muscles this exercise works:',
      coach: 'What the camera coach checks', coachLead: 'In KALIST, the coach tracks your joints through the camera, right on the phone. For this exercise, it uses these checks.',
      progression: 'Progression', before: 'Previous step', after: 'Next step', similar: 'Similar exercises',
      inPath: (link, i, n) => `Step ${i} of ${n} in the ${link} path.`, inGuide: (link, i, n) => `Step ${i} of ${n} in the ${link} guide.`,
      inApp: 'This exercise is in KALIST', inAppLead: 'Find it with its animation and log your sets in your workouts.', inAppCoach: 'Find it with its animation, log your sets and let the camera coach check your form.',
      ids: { steps: 'form', muscles: 'muscles', mistakes: 'mistakes', coach: 'coach', progression: 'progression' },
      titles: name => [`${name}: proper form and muscles worked | KALIST`, `${name}: form and muscles worked | KALIST`, `${name}: proper form | KALIST`, `${name} | KALIST`],
      descriptions: ({ name, muscles, target, level }) => [
        `${name}: step-by-step form, muscles worked (${muscles}), common mistakes and a target of ${target}.`,
        `${name}: step-by-step form, muscles worked (${muscles}) and common mistakes.`,
        `${name}: step-by-step form, muscles worked and common mistakes. ${level} level.`]
    },
    library: { all: 'All', allLevels: 'All levels', count: 'movements', play: 'Play the animation', partOf: 'In the guide', target: 'Goal', filters: 'Filter exercises', category: 'Category', level: 'Level' },
    reps: n => `3 × ${n} reps`, secs: n => `3 × ${n} s`,
    blog: { eyebrow: 'Calisthenics blog', read: 'Read the article', related: 'More to read', all: 'All articles', prev: 'Previous article', next: 'Next article', navLabel: 'Previous and next article' },
    crumbs: { guides: 'Guides', exercises: 'Exercises', blog: 'Blog' },
    footer: { site: 'Site', legal: 'Information', privacy: 'Privacy', terms: 'Terms of use', notice: 'Legal notice', support: 'Support', contact: 'Contact', rights: 'All rights reserved.' },
    health: 'The advice on this site is general and does not replace a doctor’s opinion. Warm up, choose a suitable variation and stop if you feel pain.',
    notFound: { title: 'Page not found', lead: 'This page does not exist or has moved.', back: 'Back to the home page' },
    date: d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  },
  es: {
    locale: 'es_ES', skip: 'Saltar al contenido', menu: 'Menú', home: 'Inicio', toDark: 'Cambiar al diseño negro', toLight: 'Cambiar al diseño blanco',
    nav: { guides: 'Guías', exercises: 'Ejercicios', blog: 'Blog', app: 'La app' },
    switchTo: 'Español', switchLabel: 'Leer esta página en español',
    paths: { guides: '/es/guias/', exercises: '/es/ejercicios/', blog: '/es/blog/' },
    tagline: 'App de calistenia: programas con el peso corporal, rutas de figuras y entrenador con cámara en el dispositivo.',
    store: { soon: 'Muy pronto en iOS', notify: 'Avísame para iOS', notifySubject: 'Avísame del lanzamiento iOS de KALIST', googlePlay: 'Disponible en Google Play', appStore: 'Descargar en App Store' },
    hero: { eyebrow: 'App de calistenia', title: 'La app de calistenia que te lleva de la primera flexión al front lever', lead: `Programas con el peso corporal, ${APP.moves} movimientos animados y un entrenador con cámara que cuenta tus repeticiones directamente en tu teléfono.`, secondary: 'Ver las guías de progresión', alt: 'Atleta de calistenia KALIST en render 3D, de pie y de frente, pantalón corto verde lima' },
    stats: [[String(APP.moves), 'movimientos animados'], [String(APP.plans), 'programas'], ['7', 'rutas de figuras'], ['5', 'idiomas']],
    features: { eyebrow: 'Qué hace KALIST', title: 'Todo para progresar con el peso corporal', items: [
      ['La Ruta', 'Seis mundos, de Beginner a Expert. Cada paso fija un objetivo claro: repeticiones, serie, mantenimiento o dominio. Supéralo para desbloquear el siguiente.'],
      [`${APP.moves} movimientos animados`, 'Cada variante tiene su animación anatómica, sus músculos, sus claves técnicas y los errores a evitar. De la plancha al front lever.'],
      [`${APP.plans} programas`, 'De principiante a avanzado, con el peso corporal o en el gimnasio, en ciclos de seis semanas: calentamiento, series, rangos de repeticiones y descanso. El objetivo sube cuando estás listo.'],
      ['Un entrenador con cámara privado', 'Apoya el teléfono: el entrenador sigue tus articulaciones, cuenta las repeticiones completas y mide tus mantenimientos. Ninguna imagen sale del dispositivo.']] },
    shots: { eyebrow: 'Dentro de la app', title: 'Pensada para el teléfono, en el parque o en casa', items: [['parcours', 'La Ruta, de Beginner a Expert'], ['mouvement', 'Una ficha por movimiento, con su animación'], ['coach', 'El entrenador con cámara, en el dispositivo']] },
    guidesBlock: { eyebrow: 'Guías de progresión', title: 'Aprende las figuras de la calistenia', lead: 'De la primera flexión al front lever: catorce guías completas, con cada paso animado, el objetivo a alcanzar y el momento de pasar al siguiente.', all: 'Todas las guías', more: 'Más progresiones', moreLead: 'Tres figuras de fuerza, explicadas paso a paso en el blog.' },
    live: { eyebrow: 'Modelos 3D', title: 'Gira alrededor de cada movimiento', lead: `Los ${APP.moves} movimientos tienen su modelo 3D animado. Mira el gesto de frente, de perfil o de espaldas: los músculos que trabajan aparecen en rojo.`, pick: 'Elegir un movimiento', on: 'Girar en 3D', wait: 'Preparando el 3D…', off: 'Salir del 3D', tip: 'Desliza para girar alrededor del atleta.', fail: 'El 3D no funciona en este dispositivo.' },
    libraryBlock: { eyebrow: 'Biblioteca', title: `${N} ejercicios con el peso corporal, de principiante a avanzado`, lead: 'Flexiones, dominadas, fondos, core, piernas, anillas y figuras estáticas: cada movimiento está animado, con sus músculos y sus claves.', cta: 'Ver todos los ejercicios' },
    blogBlock: { eyebrow: 'Blog', title: 'Consejos para empezar bien', all: 'Todos los artículos' },
    privacy: { eyebrow: 'Privacidad', title: 'Tu entrenamiento se queda en tu teléfono', lead: 'Sin cuenta que crear, sin publicidad, sin rastreo. El análisis de vídeo se hace en el dispositivo, tus sesiones y tus vídeos se quedan ahí. Exporta una copia cuando quieras.' },
    faqTitle: 'Preguntas frecuentes',
    faq: [
      ['¿Qué es la calistenia?', 'La calistenia es el entrenamiento con el peso corporal: flexiones, dominadas, fondos, sentadillas, core y después figuras como el muscle-up, el handstand, el front lever o la planche. Se practica con poco material, en un parque de street workout o en casa.'],
      ['¿KALIST es gratis?', 'Sí. La versión gratuita incluye toda la biblioteca de movimientos, el seguimiento de sesiones, la Ruta, cuatro programas y tres análisis con cámara al mes. KALIST Premium, por suscripción, desbloquea los 46 programas, la creación de sesiones y los análisis sin límite.'],
      ['¿Hace falta material?', 'No para empezar: muchos movimientos se hacen sin material. Una barra de dominadas, unas paralelas o unas anillas abren después las figuras de tirón y equilibrio. Cada ficha indica el material útil.'],
      ['¿Mis vídeos se envían a internet?', 'No. El entrenador analiza la imagen de la cámara directamente en tu teléfono. Los vídeos solo se graban si lo activas, y solo salen del dispositivo si tú los compartes.'],
      ['¿Dónde descargar KALIST?', 'KALIST está disponible en Google Play para Android. La versión iOS llegará muy pronto. Preguntas: kalist.support@gmail.com.']],
    finalCta: { title: '¿Listo para la siguiente figura?', lead: 'KALIST está disponible en Google Play, iOS muy pronto. Gratis, en español, francés, inglés, alemán y chino.' },
    guide: { eyebrow: 'Guía de progresión', steps: 'pasos', step: 'Paso', target: 'Objetivo', muscles: 'Músculos', read: 'min de lectura', updated: 'Actualizado el', toc: 'Índice', related: 'Otras guías', inApp: 'Esta ruta está en KALIST', inAppLead: 'Sigue cada paso con su animación, registra tus series y deja que el entrenador con cámara cuente tus repeticiones.', animation: 'Animación', seeGuide: 'Ver la guía' },
    exercise: { eyebrow: 'Ejercicio', see: 'Ver la ficha', steps: 'Ejecución paso a paso', muscles: 'Músculos trabajados', mistakes: 'Errores frecuentes', safety: 'Seguridad:', musclesLead: 'Los músculos principales que trabaja este ejercicio:', coach: 'Qué comprueba el entrenador con cámara', coachLead: 'En KALIST, el entrenador sigue tus articulaciones con la cámara, directamente en el teléfono. Para este ejercicio aplica estas referencias.', progression: 'Progresión', before: 'Paso anterior', after: 'Paso siguiente', similar: 'Ejercicios parecidos', inPath: (link, i, n) => `Paso ${i} de ${n} de la ruta ${link}.`, inGuide: (link, i, n) => `Paso ${i} de ${n} de la guía ${link}.`, inApp: 'Este ejercicio está en KALIST', inAppLead: 'Encuéntralo con su animación y registra tus series en tus sesiones.', inAppCoach: 'Encuéntralo con su animación, registra tus series y deja que el entrenador con cámara compruebe tu ejecución.', ids: { steps: 'ejecucion', muscles: 'musculos', mistakes: 'errores', coach: 'entrenador', progression: 'progresion' }, titles: name => [`${name}: técnica y músculos trabajados | KALIST`, `${name}: técnica y músculos | KALIST`, `${name}: técnica | KALIST`, `${name} | KALIST`], descriptions: ({ name, muscles, target, level }) => [`${name}: ejecución paso a paso, músculos trabajados (${muscles}), errores frecuentes y objetivo de ${target}.`, `${name}: ejecución paso a paso, músculos trabajados (${muscles}) y errores frecuentes.`, `${name}: ejecución paso a paso, músculos trabajados y errores frecuentes. Nivel ${level}.`] },
    library: { all: 'Todos', allLevels: 'Todos los niveles', count: 'movimientos', play: 'Reproducir la animación', partOf: 'En la guía', target: 'Objetivo', filters: 'Filtrar los ejercicios', category: 'Categoría', level: 'Nivel' },
    reps: n => `3 × ${n} repeticiones`, secs: n => `3 × ${n} s`,
    blog: { eyebrow: 'Blog de calistenia', read: 'Leer el artículo', related: 'También te puede interesar', all: 'Todos los artículos', prev: 'Artículo anterior', next: 'Artículo siguiente', navLabel: 'Artículo anterior y siguiente' },
    crumbs: { guides: 'Guías', exercises: 'Ejercicios', blog: 'Blog' },
    footer: { site: 'El sitio', legal: 'Información', privacy: 'Privacidad', terms: 'Condiciones de uso', notice: 'Aviso legal', support: 'Asistencia', contact: 'Contacto', rights: 'Todos los derechos reservados.' },
    health: 'Los consejos de este sitio son generales y no sustituyen la opinión de un médico. Calienta, elige una variante adecuada y detente si sientes dolor.',
    notFound: { title: 'Página no encontrada', lead: 'Esta página no existe o ha cambiado de dirección.', back: 'Volver al inicio' },
    date: d => new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
  },
  de: {
    locale: 'de_DE', skip: 'Zum Inhalt springen', menu: 'Menü', home: 'Start', toDark: 'Zum schwarzen Design wechseln', toLight: 'Zum weißen Design wechseln',
    nav: { guides: 'Anleitungen', exercises: 'Übungen', blog: 'Blog', app: 'Die App' },
    switchTo: 'Deutsch', switchLabel: 'Diese Seite auf Deutsch lesen',
    paths: { guides: '/de/anleitungen/', exercises: '/de/uebungen/', blog: '/de/blog/' },
    tagline: 'Calisthenics-App: Trainingspläne mit dem eigenen Körpergewicht, Skill-Pfade und Kamera-Coach auf dem Gerät.',
    store: { soon: 'Bald für iOS', notify: 'Für iOS benachrichtigen', notifySubject: 'Benachrichtige mich zum iOS-Start von KALIST', googlePlay: 'Verfügbar bei Google Play', appStore: 'Im App Store laden' },
    hero: { eyebrow: 'Calisthenics-App', title: 'Die Calisthenics-App, die dich vom ersten Liegestütz zum Front Lever bringt', lead: `Trainingspläne mit dem eigenen Körpergewicht, ${APP.moves} animierte Bewegungen und ein Kamera-Coach, der deine Wiederholungen direkt auf deinem Handy zählt.`, secondary: 'Progressions-Anleitungen ansehen', alt: 'KALIST Calisthenics-Athlet als 3D-Rendering, stehend von vorn, limettengrüne Shorts' },
    stats: [[String(APP.moves), 'animierte Bewegungen'], [String(APP.plans), 'Programme'], ['7', 'Skill-Pfade'], ['5', 'Sprachen']],
    features: { eyebrow: 'Was KALIST kann', title: 'Alles, um mit dem eigenen Körpergewicht stärker zu werden', items: [
      ['Der Pfad', 'Sechs Welten, von Beginner bis Expert. Jeder Schritt setzt ein klares Ziel: Wiederholungen, ein Satz, eine Haltezeit oder Beherrschung. Schaffe ihn, um den nächsten freizuschalten.'],
      [`${APP.moves} animierte Bewegungen`, 'Jede Variante hat ihre anatomische Animation, ihre Muskeln, Technik-Hinweise und Fehler, die du vermeiden solltest. Vom Plank bis zum Front Lever.'],
      [`${APP.plans} Programme`, 'Vom Anfänger bis zum Fortgeschrittenen, mit dem Körpergewicht oder im Studio, in Sechs-Wochen-Zyklen: Aufwärmen, Sätze, Wiederholungsbereiche und Pausen. Das Ziel steigt, wenn du bereit bist.'],
      ['Ein privater Kamera-Coach', 'Stelle das Handy ab: Der Coach verfolgt deine Gelenke, zählt vollständige Wiederholungen und misst deine Haltezeiten. Kein Bild verlässt das Gerät.']] },
    shots: { eyebrow: 'In der App', title: 'Für dein Handy gemacht, im Park wie zu Hause', items: [['parcours', 'Der Pfad, von Beginner bis Expert'], ['mouvement', 'Eine Seite pro Bewegung, mit ihrer Animation'], ['coach', 'Der Kamera-Coach, auf dem Gerät']] },
    guidesBlock: { eyebrow: 'Progressions-Anleitungen', title: 'Lerne die Calisthenics-Skills', lead: 'Vom ersten Liegestütz zum Front Lever: vierzehn vollständige Anleitungen, jeder Schritt animiert, mit dem Ziel und dem richtigen Zeitpunkt für den nächsten Schritt.', all: 'Alle Anleitungen', more: 'Weitere Progressionen', moreLead: 'Drei Kraft-Skills, im Blog Schritt für Schritt erklärt.' },
    live: { eyebrow: '3D-Modelle', title: 'Sieh jede Bewegung von allen Seiten', lead: `Alle ${APP.moves} Bewegungen haben ein animiertes 3D-Modell. Sieh dir die Technik von vorn, von der Seite oder von hinten an: Die arbeitenden Muskeln sind rot.`, pick: 'Bewegung wählen', on: 'In 3D drehen', wait: '3D wird vorbereitet…', off: '3D verlassen', tip: 'Ziehen, um den Athleten zu drehen.', fail: '3D funktioniert auf diesem Gerät nicht.' },
    libraryBlock: { eyebrow: 'Bibliothek', title: `${N} Körpergewichtsübungen, von Anfänger bis Fortgeschritten`, lead: 'Liegestütze, Klimmzüge, Dips, Core, Beine, Ringe und statische Skills: Jede Bewegung ist animiert, mit ihren Muskeln und Hinweisen.', cta: 'Alle Übungen ansehen' },
    blogBlock: { eyebrow: 'Blog', title: 'Tipps für einen guten Start', all: 'Alle Artikel' },
    privacy: { eyebrow: 'Privatsphäre', title: 'Dein Training bleibt auf deinem Handy', lead: 'Kein Konto nötig, keine Werbung, kein Tracking. Die Videoanalyse läuft auf dem Gerät, deine Einheiten und Videos bleiben dort. Exportiere ein Backup, wann du willst.' },
    faqTitle: 'Häufige Fragen',
    faq: [
      ['Was ist Calisthenics?', 'Calisthenics ist Training mit dem eigenen Körpergewicht: Liegestütze, Klimmzüge, Dips, Kniebeugen, Core und danach Skills wie Muscle-up, Handstand, Front Lever oder Planche. Es braucht wenig Ausrüstung und funktioniert im Street-Workout-Park wie zu Hause.'],
      ['Ist KALIST kostenlos?', 'Ja. Die kostenlose Version enthält die ganze Bewegungsbibliothek, Trainings-Tracking, den Pfad, vier Programme und drei Kamera-Analysen pro Monat. KALIST Premium, als Abo, schaltet alle 46 Programme, eigene Workouts und unbegrenzte Analysen frei.'],
      ['Brauche ich Ausrüstung?', 'Nicht zum Start: Viele Bewegungen gehen ganz ohne. Eine Klimmzugstange, Parallettes oder Ringe öffnen danach die Zug- und Balance-Skills. Jede Übungsseite nennt die nötige Ausrüstung.'],
      ['Werden meine Videos hochgeladen?', 'Nein. Der Coach analysiert das Kamerabild direkt auf deinem Handy. Videos werden nur aufgenommen, wenn du das einschaltest, und verlassen das Gerät nur, wenn du sie selbst teilst.'],
      ['Wo kann ich KALIST laden?', 'KALIST ist bei Google Play für Android verfügbar. Die iOS-Version kommt bald. Fragen: kalist.support@gmail.com.']],
    finalCta: { title: 'Bereit für deinen nächsten Skill?', lead: 'KALIST ist bei Google Play verfügbar, iOS kommt bald. Kostenlos, auf Deutsch, Französisch, Englisch, Spanisch und Chinesisch.' },
    guide: { eyebrow: 'Progressions-Anleitung', steps: 'Schritte', step: 'Schritt', target: 'Ziel', muscles: 'Muskeln', read: 'Min. Lesezeit', updated: 'Aktualisiert am', toc: 'Inhalt', related: 'Weitere Anleitungen', inApp: 'Dieser Pfad ist in KALIST', inAppLead: 'Folge jedem Schritt mit seiner Animation, trage deine Sätze ein und lass den Kamera-Coach deine Wiederholungen zählen.', animation: 'Animation', seeGuide: 'Anleitung lesen' },
    exercise: { eyebrow: 'Übung', see: 'Übung ansehen', steps: 'Ausführung Schritt für Schritt', muscles: 'Beanspruchte Muskeln', mistakes: 'Häufige Fehler', safety: 'Sicherheit:', musclesLead: 'Die wichtigsten Muskeln, die diese Übung beansprucht:', coach: 'Was der Kamera-Coach prüft', coachLead: 'In KALIST verfolgt der Coach deine Gelenke über die Kamera, direkt auf dem Handy. Für diese Übung nutzt er diese Prüfungen.', progression: 'Progression', before: 'Vorheriger Schritt', after: 'Nächster Schritt', similar: 'Ähnliche Übungen', inPath: (link, i, n) => `Schritt ${i} von ${n} im Pfad ${link}.`, inGuide: (link, i, n) => `Schritt ${i} von ${n} in der Anleitung ${link}.`, inApp: 'Diese Übung ist in KALIST', inAppLead: 'Finde sie mit ihrer Animation und trage deine Sätze in deine Workouts ein.', inAppCoach: 'Finde sie mit ihrer Animation, trage deine Sätze ein und lass den Kamera-Coach deine Ausführung prüfen.', ids: { steps: 'ausfuehrung', muscles: 'muskeln', mistakes: 'fehler', coach: 'coach', progression: 'progression' }, titles: name => [`${name}: Technik und beanspruchte Muskeln | KALIST`, `${name}: Technik und Muskeln | KALIST`, `${name}: Technik | KALIST`, `${name} | KALIST`], descriptions: ({ name, muscles, target, level }) => [`${name}: Ausführung Schritt für Schritt, beanspruchte Muskeln (${muscles}), häufige Fehler und Ziel ${target}.`, `${name}: Ausführung Schritt für Schritt, beanspruchte Muskeln (${muscles}) und häufige Fehler.`, `${name}: Ausführung Schritt für Schritt, beanspruchte Muskeln und häufige Fehler. Level ${level}.`] },
    library: { all: 'Alle', allLevels: 'Alle Level', count: 'Bewegungen', play: 'Animation abspielen', partOf: 'In der Anleitung', target: 'Ziel', filters: 'Übungen filtern', category: 'Kategorie', level: 'Level' },
    reps: n => `3 × ${n} Wiederholungen`, secs: n => `3 × ${n} s`,
    blog: { eyebrow: 'Calisthenics-Blog', read: 'Artikel lesen', related: 'Mehr zu lesen', all: 'Alle Artikel', prev: 'Vorheriger Artikel', next: 'Nächster Artikel', navLabel: 'Vorheriger und nächster Artikel' },
    crumbs: { guides: 'Anleitungen', exercises: 'Übungen', blog: 'Blog' },
    footer: { site: 'Seite', legal: 'Informationen', privacy: 'Datenschutz', terms: 'Nutzungsbedingungen', notice: 'Impressum', support: 'Support', contact: 'Kontakt', rights: 'Alle Rechte vorbehalten.' },
    health: 'Die Hinweise auf dieser Seite sind allgemein und ersetzen keine ärztliche Beratung. Wärm dich auf, wähle eine passende Variante und höre bei Schmerzen auf.',
    notFound: { title: 'Seite nicht gefunden', lead: 'Diese Seite existiert nicht oder ist umgezogen.', back: 'Zurück zur Startseite' },
    date: d => new Date(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
  }

};
