// Génère index.html (français) et en/index.html (anglais) depuis une seule structure.
// Pour changer un texte : modifier T ci-dessous, puis `npm run build`.
import { writeFileSync, mkdirSync } from 'node:fs';

const T = {
  fr: {
    path: '/', other: '/en/', otherLabel: 'EN', otherName: 'English version', locale: 'fr_FR',
    title: 'Otmane Douimi, architecte IA à Casablanca',
    desc: 'Architecte IA à Casablanca : IA générative, agents LLM et automatisation. Plateforme interne chez Attijariwafa Bank, Doctopus, Win &amp; Win.',
    ogDesc: 'IA générative, agents LLM et plus de 60 robots en production. Ce sont eux qui animent ce portfolio.',
    skip: 'Aller au contenu', navLabel: 'Navigation principale',
    nav: ['Votre projet', 'Réalisations', 'Expérience', 'Formation', 'Compétences', 'Contact'], sound: 'Activer le son', soundWord: 'Son',
    h1: 'Otmane Douimi, architecte IA',
    hero: ['Je construis vos agents IA et vos automatisations.', 'Architecte IA à Casablanca'],
    offer: ['<span class="nb">Que voulez-vous</span> automatiser&nbsp;?', 'Choisissez, décrivez, envoyez. Votre message arrive directement sur mon WhatsApp.', 'Votre besoin',
      [['Un agent IA', 'Il répond à partir de vos documents et de vos outils'], ['Une tâche à automatiser', 'Saisie, factures, contrôles, rapports'], ['Une application', 'Un logiciel en ligne, de l’idée à la mise en service'], ['Autre chose', 'Un avis, un audit, une architecture']],
      'Décrivez-le en une phrase', 'Exemple : trier 200 factures par semaine', 'Envoyer sur WhatsApp', 'Envoyer par e-mail', 'Bonjour Otmane, mon besoin : '],
    start: 'Décrire mon projet',
    cv: ['Télécharger le CV', '/cv/CV_Otmane_Douimi_FR.pdf'],
    profile: ['À propos', 'Votre équipe a mieux à faire que du copier-coller.', 'Je conçois les robots et les agents IA qui prennent le relais. Data scientist de formation, développeur RPA puis architecte IA, je parle au métier comme aux développeurs. Et je suis entrepreneur&nbsp;: je construis aussi mes propres produits.', 'otmane --version', [['version', '3.0, architecte IA'], ['changelog', '1.0 data scientist, 2.0 développeur RPA'], ['uptime', 'plus de 8 ans'], ['secteurs', 'banque, finance, télécoms'], ['en_prod', 'plus de 60 robots, 2 SaaS'], ['langues', 'français, anglais, arabe'], ['bug_connu', 'automatise tout ce qui se répète']], 'Confier une tâche'],
    xp: 'Expérience professionnelle',
    jobs: [
      ['Attijariwafa Bank', 'Architecte IA, Smart Automation', '2021 à aujourd’hui, Casablanca', ['Plateforme RPA et IA cloud-native conçue et construite en interne : <b>plus de 60 robots en production</b>.', 'Services LLM, RAG et OCR mutualisés, reliés au core banking par des API réutilisables.', 'Mise en production d’un robot ramenée de <b>6 à moins de 2 semaines</b>.', 'Sécurité, disponibilité et revues de conception entre squads.'], 'LLM, RAG, Python, Java, Kafka, Kubernetes, Keycloak'],
      ['Capgemini', 'Ingénieur logiciel senior, solutions RPA', '2019 à 2021, client La Poste (France)', ['Bibliothèque Python réutilisée sur tout le portefeuille : web, mainframe, OCR, classification de documents.', 'Architecture des solutions RPA, de l’analyse des processus au déploiement.', 'Docker, GitLab CI, tests unitaires et E2E, mentorat des juniors.'], 'Python, UiPath, Power Automate, Selenium, Docker'],
      ['Crédit du Maroc', 'Data Scientist / Engineer, DataLab', '2018 à 2019, Casablanca', ['Machine learning classique : pipelines de scoring d’appétence, de la construction à l’industrialisation.', 'Campagnes CRM de bout en bout et tableaux de bord KPI.'], 'Python, SAS EG, Unica']],
    edu: ['Formation et certifications', [['2015 à 2018', 'Diplôme d’Ingénieur, Data Science et Big Data', 'ENSIAS, Rabat'], ['2013 à 2015', 'Licence Mathématiques et Informatique', 'FST Mohammedia'], ['2020', 'Certified SAFe 5 Practitioner', 'Scaled Agile, Inc.'], ['2018', 'Machine Learning', 'Université de Stanford, Coursera']]],
    projects: 'Mes produits en ligne',
    doctopus: ['Le logiciel des cabinets médicaux marocains. Dossier patient, ordonnances avec le catalogue des médicaments du Maroc, salle d’attente et encaissements, partagés en temps réel entre le médecin et son assistant(e).', 'Next.js, Supabase, PostgreSQL, Drizzle, AI SDK', 'Ouvrir mydoctopus.tech'],
    agent: ['L’agent qui a lu le dossier.', 'Dans Doctopus, le médecin interroge un assistant LLM pendant la consultation.', [
      ['Contexte', 'Allergies, antécédents et ordonnances sont lus avant de répondre.'],
      ['Outils', 'Les prix des médicaments viennent du catalogue, par tool calling.'],
      ['Garde-fous', 'Des hypothèses, jamais de diagnostic. L’identité du patient n’est pas transmise.'],
      ['Coûts', 'Chaque cabinet a son budget de crédits.']]],
    win: ['Des jeux par QR code pour les restaurants, cafés et commerces. Le client scanne, laisse un avis ou s’abonne, puis tente sa chance à la roue, à la machine à sous ou à la boîte mystère.', 'Next.js, Preact, Hono, Cloudflare Workers, Neon Postgres', 'Lancer la roue', 'Ouvrir winandwin.club'],
    skillsTitle: 'Compétences', skillsTip: 'Cliquez sur un domaine ou sur un robot.', skillsLabel: 'Domaines d’expertise',
    skills: [['IA générative', 'Agents, tool calling, RAG, services LLM, garde-fous'], ['Machine learning', 'Scoring, NLP, OCR, classification de documents'], ['Architecture', 'Architecture cible, C4 / UML, API, événementiel'], ['Logiciel', 'Python, Java, TypeScript, SQL, microservices, TDD'], ['Cloud et DevOps', 'Kubernetes, Helm, Kafka, Keycloak, GitLab CI, Grafana']],
    github: ['Le code est sur GitHub.', [['doctopus', 'Gestion de cabinet médical et assistant LLM. TypeScript'], ['winandwin', 'Monorepo : dashboard, jeu et API. TypeScript'], ['extractor', 'Générateur de rapports marketing. Flask, Selenium']], 'Voir github.com/douimi'],
    contact: ['Parlons de votre projet.', 'Par téléphone, WhatsApp ou e-mail, en français, en anglais ou en arabe.', 'Portrait d’Otmane Douimi'],
  },
  en: {
    path: '/en/', other: '/', otherLabel: 'FR', otherName: 'Version française', locale: 'en_US',
    title: 'Otmane Douimi, AI architect in Casablanca',
    desc: 'AI architect in Casablanca: generative AI, LLM agents and automation. In-house platform at Attijariwafa Bank, Doctopus, Win &amp; Win.',
    ogDesc: 'Generative AI, LLM agents and more than 60 robots in production. They run this portfolio too.',
    skip: 'Skip to content', navLabel: 'Main navigation',
    nav: ['Your project', 'Work', 'Experience', 'Education', 'Skills', 'Contact'], sound: 'Turn sound on', soundWord: 'Sound',
    h1: 'Otmane Douimi, AI architect',
    hero: ['I build your AI agents and your automations.', 'AI architect in Casablanca'],
    offer: ['What do you want to automate?', 'Pick one, describe it, send it. Your message lands straight on my WhatsApp.', 'What you need',
      [['An AI agent', 'It answers from your own documents and tools'], ['A task to automate', 'Data entry, invoices, checks, reports'], ['An application', 'Online software, from idea to launch'], ['Something else', 'Advice, an audit, an architecture']],
      'Describe it in one sentence', 'Example: sort 200 invoices a week', 'Send on WhatsApp', 'Send by email', 'Hello Otmane, what I need: '],
    start: 'Describe my project',
    cv: ['Download my CV', '/cv/CV_Otmane_Douimi_EN.pdf'],
    profile: ['About me', 'Your team has better things to do than copy and paste.', 'I design the robots and AI agents that take over. Trained as a data scientist, then an RPA developer and now an AI architect, I speak to business teams as easily as to developers. I am an entrepreneur too: I build my own products.', 'otmane --version', [['version', '3.0, AI architect'], ['changelog', '1.0 data scientist, 2.0 RPA developer'], ['uptime', 'more than 8 years'], ['sectors', 'banking, finance, telecoms'], ['in_prod', 'more than 60 robots, 2 SaaS'], ['languages', 'French, English, Arabic'], ['known_bug', 'automates anything done twice']], 'Hand me a task'],
    xp: 'Professional experience',
    jobs: [
      ['Attijariwafa Bank', 'AI architect, Smart Automation', '2021 to present, Casablanca', ['Cloud-native RPA and AI platform, designed and built in-house: <b>more than 60 robots in production</b>.', 'Shared LLM, RAG and OCR services, linked to core banking through reusable APIs.', 'Time to put a robot into production cut from <b>6 weeks to under 2</b>.', 'Security, availability and design reviews across squads.'], 'LLM, RAG, Python, Java, Kafka, Kubernetes, Keycloak'],
      ['Capgemini', 'Senior software engineer, RPA solutions', '2019 to 2021, client La Poste (France)', ['Python library reused across the whole portfolio: web, mainframe, OCR, document classification.', 'RPA solution architecture, from process analysis to deployment.', 'Docker, GitLab CI, unit and E2E tests, mentoring of junior engineers.'], 'Python, UiPath, Power Automate, Selenium, Docker'],
      ['Crédit du Maroc', 'Data Scientist / Engineer, DataLab', '2018 to 2019, Casablanca', ['Classic machine learning: propensity scoring pipelines, from first build to production.', 'CRM campaigns end to end and KPI dashboards.'], 'Python, SAS EG, Unica']],
    edu: ['Education and certifications', [['2015 to 2018', 'Engineering degree, Data Science and Big Data', 'ENSIAS, Rabat'], ['2013 to 2015', 'Bachelor’s degree, Mathematics and Computer Science', 'FST Mohammedia'], ['2020', 'Certified SAFe 5 Practitioner', 'Scaled Agile, Inc.'], ['2018', 'Machine Learning', 'Stanford University, Coursera']]],
    projects: 'My live products',
    doctopus: ['Practice software for doctors in Morocco. Patient records, prescriptions with the Moroccan drug catalogue, waiting room and payments, shared in real time between the doctor and the assistant.', 'Next.js, Supabase, PostgreSQL, Drizzle, AI SDK', 'Open mydoctopus.tech'],
    agent: ['The agent that has read the file.', 'In Doctopus, the doctor can question an LLM assistant during the visit.', [
      ['Context', 'It reads allergies, history and prescriptions before answering.'],
      ['Tools', 'Drug prices come from the catalogue, through tool calling.'],
      ['Guardrails', 'Hypotheses, never a diagnosis. The patient’s identity is not sent.'],
      ['Costs', 'Each practice has its own credit budget.']]],
    win: ['QR code games for restaurants, cafés and shops. Customers scan, leave a review or follow the page, then try the wheel, the slot machine or the mystery box.', 'Next.js, Preact, Hono, Cloudflare Workers, Neon Postgres', 'Spin the wheel', 'Open winandwin.club'],
    skillsTitle: 'Skills', skillsTip: 'Click an area, or any robot.', skillsLabel: 'Areas of expertise',
    skills: [['Generative AI', 'Agents, tool calling, RAG, LLM services, guardrails'], ['Machine learning', 'Scoring, NLP, OCR, document classification'], ['Architecture', 'Target architecture, C4 / UML, APIs, event-driven'], ['Software', 'Python, Java, TypeScript, SQL, microservices, TDD'], ['Cloud and DevOps', 'Kubernetes, Helm, Kafka, Keycloak, GitLab CI, Grafana']],
    github: ['The code is on GitHub.', [['doctopus', 'Medical practice software with an LLM assistant. TypeScript'], ['winandwin', 'Monorepo: dashboard, game and API. TypeScript'], ['extractor', 'Marketing report generator. Flask, Selenium']], 'See github.com/douimi'],
    contact: ['Let’s talk about your project.', 'By phone, WhatsApp or email, in English, French or Arabic.', 'Portrait of Otmane Douimi'],
  },
};

const chap = (id, f, bg, ink, inner, cls = '') => `
  <section${id ? ` id="${id}"` : ''} class="chap ${cls}" data-f="${f}" data-bg="${bg}" data-ink="${ink}">
    <div class="pin">${inner}</div>
  </section>`;
const txt = (inner, wide) => `<div class="txt${wide ? ' txt--wide' : ''}">${inner}</div>`;
const ext = (href, label, cls = 'btn') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;
const TEL = '+212 628 823 717', WA = 'https://wa.me/212628823717', MAIL = 'douimiotmane@gmail.com';
const SITE = 'https://otmanedouimi.page';

const page = (lang) => {
  const t = T[lang];
  return `<!doctype html>
<!-- Généré par scripts/pages.mjs -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${t.desc}">
<link rel="canonical" href="${SITE}${t.path}">
<link rel="alternate" hreflang="fr" href="${SITE}/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta name="theme-color" content="#ff6a2b">
<meta property="og:type" content="website">
<meta property="og:locale" content="${t.locale}">
<meta property="og:url" content="${SITE}${t.path}">
<meta property="og:title" content="${t.h1}">
<meta property="og:description" content="${t.ogDesc}">
<meta property="og:image" content="${SITE}/img/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/style.css">
</head>
<body>
<a class="skip" href="#projet">${t.skip}</a>
<header class="bar">
  <a class="bar__name" href="#accueil">Otmane Douimi</a>
  <nav aria-label="${t.navLabel}">${['projet', 'projets', 'experience', 'formation', 'competences', 'contact'].map((id, i) => `<a href="#${id}">${t.nav[i]}</a>`).join('')}<a class="wa" href="${WA}" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="lang" id="sound" aria-pressed="false" aria-label="${t.sound}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="off" d="m17 9 5 6m0-6-5 6"/><path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg></button><a class="lang" id="lang" href="${t.other}" hreflang="${lang === 'fr' ? 'en' : 'fr'}" lang="${lang === 'fr' ? 'en' : 'fr'}" aria-label="${t.otherName}">${t.otherLabel}</a></nav>
</header>
<canvas id="scene" aria-hidden="true"></canvas>
<div id="tags" aria-hidden="true"></div>
<div id="bubble" aria-hidden="true"></div>
<main>
  <section id="accueil" class="hero" data-f="crowd" data-bg="#ff6a2b" data-ink="#1b0d05">
    <div class="hero__name"><h1 aria-label="${t.h1}"><span class="line" aria-hidden="true">Otmane</span><span class="line" aria-hidden="true">Douimi</span></h1></div>
    <div class="hero__info">
      <p><strong>${t.hero[0]}</strong><span class="direct"><a href="tel:${TEL.replace(/ /g, '')}">${TEL}</a><a href="mailto:${MAIL}">${MAIL}</a><span>${t.hero[1]}</span></span></p>
      <p class="hero__cta"><a class="btn" href="#projet">${t.start}</a><a class="btn btn--line" href="${t.cv[1]}" download>${t.cv[0]}</a></p>
    </div>
  </section>
${chap('projet', 'offer', '#fbe6cd', '#2a1406', txt(`<h2>${t.offer[0]}</h2><p>${t.offer[1]}</p>
      <form id="lead" action="${WA}" method="get" target="_blank" data-hello="${t.offer[8]}">
        <fieldset><legend>${t.offer[2]}</legend>${t.offer[3].map(([a, b], i) => `<label><input type="radio" name="need" value="${a}"${i ? '' : ' checked'}><span><b>${a}</b>${b}</span></label>`).join('')}</fieldset>
        <label class="say">${t.offer[4]}<textarea name="text" rows="2" maxlength="600" placeholder="${t.offer[5]}"></textarea></label>
        <p class="cta"><button class="btn" type="submit">${t.offer[6]}</button><button class="btn btn--line" type="button" id="bymail">${t.offer[7]}</button></p>
      </form>`, 1))}
${chap('profil', 'eight', '#e6ede8', '#10201c', txt(`<p class="kind">${t.profile[0]}</p><h2>${t.profile[1]}</h2><p>${t.profile[2]}</p><div class="term"><p>${t.profile[3]}</p><dl>${t.profile[4].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><p class="cta"><a class="btn" href="#projet">${t.profile[5]}</a></p>`))}
${chap('projets', 'octopus', '#0b6f6b', '#f1fffb', txt(`<p class="kind">${t.projects}</p><h2 class="big">Doctopus</h2><p>${t.doctopus[0]}</p><p class="stack">${t.doctopus[1]}</p><p class="cta">${ext('https://www.mydoctopus.tech', t.doctopus[2])}</p>`))}
${chap('agent', 'agent', '#bfeedd', '#0c2b26', txt(`<p class="kind">${t.projects}, Doctopus</p><h2>${t.agent[0]}</h2><p>${t.agent[1]}</p><dl class="loop">${t.agent[2].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`))}
${chap('winandwin', 'wheel', '#ffc629', '#231700', txt(`<p class="kind">${t.projects}</p><h2 class="big">Win &amp; Win</h2><p>${t.win[0]}</p><p class="stack">${t.win[1]}</p><p class="cta"><button type="button" class="btn" id="spin">${t.win[2]}</button>${ext('https://www.winandwin.club', t.win[3], 'btn btn--line')}</p>`))}
${chap('github', 'grid', '#0e1512', '#eaf5ef', txt(`<p class="kind">${t.projects}</p><h2>${t.github[0]}</h2><ul class="repos">${t.github[1].map(([a, b]) => `<li>${ext('https://github.com/douimi/' + a, `<b>${a}</b><span>${b}</span>`, 'repo')}</li>`).join('')}</ul><p class="cta">${ext('https://github.com/douimi', t.github[2])}</p>`, 1))}
${t.jobs.map((j, i) => chap(i ? '' : 'experience', ['pipeline', 'letter', 'chart'][i], ['#10201c', '#1c3f94', '#1c3f94'][i], '#f1f7f4', txt(`<p class="kind">${t.xp}</p><h2>${j[0]}</h2><p class="role">${j[1]}</p><p class="when">${j[2]}</p><ul class="did">${j[3].map((x) => `<li>${x}</li>`).join('')}</ul><p class="stack">${j[4]}</p>`))).join('\n')}
${chap('formation', 'stairs', '#f3b8a0', '#2a0f06', txt(`<h2>${t.edu[0]}</h2><ul class="edu">${t.edu[1].map(([d, n, w]) => `<li><span>${d}</span><div><b>${n}</b>${w}</div></li>`).join('')}</ul>`))}
${chap('competences', 'planet', '#143a3a', '#f1fffb', txt(`<h2>${t.skillsTitle}</h2><p>${t.skillsTip}</p><div class="skills" role="group" aria-label="${t.skillsLabel}">${t.skills.map(([a, b], i) => `<button type="button" data-g="${i}"><b>${a}</b><span>${b}</span></button>`).join('')}</div>`, 1))}
${chap('contact', 'wave', '#ff6a2b', '#1b0d05', `<div class="end">
      <img src="/img/portrait.webp" width="500" height="625" alt="${t.contact[2]}" decoding="async">
      <div><h2 class="big">${t.contact[0]}</h2><p>${t.contact[1]}</p>
      <p class="cta">${ext(WA, 'WhatsApp')}<a class="btn btn--line" href="tel:${TEL.replace(/ /g, '')}">${TEL}</a><a class="btn btn--line" href="mailto:${MAIL}">${MAIL}</a>${ext('https://www.linkedin.com/in/otmane-douimi', 'LinkedIn', 'btn btn--line')}<a class="btn btn--line" href="${t.cv[1]}" download>${t.cv[0]}</a></p></div>
    </div>`, 'chap--end')}
</main>
<script type="module" src="/src/main.js"></script>
</body>
</html>
`;
};
mkdirSync('en', { recursive: true });
writeFileSync('index.html', page('fr'));
writeFileSync('en/index.html', page('en'));
