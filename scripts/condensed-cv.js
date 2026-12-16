// Both PDFs start from index.html. Only the condensed render uses the editorial
// summaries on each entry; names, dates, links, images, and skills are reused.
(() => {
  if (new URLSearchParams(location.search).get('cv') !== 'condensed') return;

  const text = (node) => node.textContent.trim().replace(/\s+/g, ' ');
  const element = (tag, content = '', className = '') => {
    const node = document.createElement(tag);
    node.textContent = content;
    if (className) node.className = className;
    return node;
  };
  const summary = (node) => {
    if (!node.dataset.cvSummary) throw new Error(`Missing CV summary: ${node.id}`);
    return node.dataset.cvSummary;
  };
  const heading = (title, date, level = 'h3') => {
    const row = element('div', '', 'heading');
    row.append(element(level, title), element('span', date));
    return row;
  };
  const aliases = {
    'Machine Learning Operations (MLOps)': 'MLOps',
    'Large Language Models (LLMs)': 'LLMs',
    'Amazon Web Services (AWS)': 'AWS',
    'Amazon S3': 'S3',
    'Amazon Athena': 'Athena',
    'Apache Airflow': 'Airflow',
    'AWS Lambda': 'Lambda',
    'CI/CD Pipelines': 'CI/CD',
    'High-performance Computing (HPC)': 'High-performance Computing',
  };
  const skills = (source) => {
    const full = text(source).replace(/^Skills:\s*/, '').split(', ');
    const selected = (source.dataset.cvSkills || full.slice(0, 5).join(', ')).split(', ');
    for (const name of selected) {
      if (!full.includes(name)) throw new Error(`Condensed skill missing from full list: ${name}`);
    }
    return element('p', `Skills: ${selected.map((name) => aliases[name] || name).join(', ')}`, 'skills');
  };
  const role = (source) => {
    const article = element('article', '', 'role');
    const org = source.querySelector('.entry__org').cloneNode(true);
    org.className = 'org';
    article.append(
      heading(text(source.querySelector('h3')), text(source.querySelector('.entry__header > span'))),
      org,
      element('p', summary(source)),
    );
    return article;
  };

  const name = text(document.querySelector('h1'));
  const first = element('section', '', 'sheet');
  const header = element('header');
  const identity = element('div');
  const meta = element('p', '', 'meta');
  meta.append(...Array.from(document.querySelectorAll('.hero__meta span'), (item) => item.cloneNode(true)));
  identity.append(
    element('p', text(document.querySelector('.eyebrow')), 'eyebrow'),
    element('h1', name),
    meta,
  );
  const contacts = element('div', '', 'contacts');
  for (const original of document.querySelectorAll('.icons a')) {
    const link = element('a', text(original.querySelector('.icons__label')));
    link.href = original.href;
    link.prepend(original.querySelector('i, .contact-icon').cloneNode(true));
    contacts.append(link);
  }
  header.append(identity, contacts, document.querySelector('.face').cloneNode(true));
  const upperDelta = document.getElementById('role-upper-delta');
  const upperDeltaEntry = role(upperDelta);
  upperDeltaEntry.querySelector('p:not(.org)').replaceWith(upperDelta.querySelector(':scope > ul').cloneNode(true));
  const projectDetails = element('aside', '', 'project-details');
  const websiteLink = element('a', 'jprafael.com');
  websiteLink.href = 'https://jprafael.com';
  const detailsLine = element('p', 'For more details on each project visit');
  detailsLine.append(element('br'), websiteLink);
  const qrLink = element('a', '', 'project-details__qr');
  qrLink.href = websiteLink.href;
  const qr = element('img');
  qr.src = 'image/website-qr.svg';
  qr.alt = 'QR code linking to https://jprafael.com';
  qr.width = 160;
  qr.height = 160;
  qrLink.append(qr);
  projectDetails.append(qrLink, detailsLine);
  first.append(
    header,
    element('p', summary(document.querySelector('main > .section > p')), 'profile'),
    element('h2', 'Work Experience'),
    upperDeltaEntry,
    projectDetails,
  );

  const second = element('section', '', 'sheet');
  const label = element('div', '', 'page-label');
  label.append(element('span', name), element('span', 'Professional experience & education'));
  second.append(label);
  for (const id of ['role-powercall', 'role-feedzai']) {
    const original = document.getElementById(id);
    first.append(role(original));
    const roleSkills = original.querySelector('.project__skills');
    if (roleSkills) first.append(skills(roleSkills));
  }
  second.append(element('h2', 'Academic Appointments'));
  const academic = element('div', '', 'academic');
  const research = document.getElementById('role-coimbra');
  const researchEntry = element('article');
  researchEntry.append(
    heading(`${text(research.querySelector('h3'))} · University of Coimbra / CISUC`, text(research.querySelector('.entry__header > span'))),
    element('p', summary(research)),
  );
  const internship = document.getElementById('role-ut-austin');
  const internEntry = element('article');
  internEntry.append(
    heading(`${text(internship.querySelector('h3'))} · UT Austin`, text(internship.querySelector('.entry__header > span'))),
    element('p', summary(internship)),
  );
  // Reuse the academic source links in their shorter descriptions.
  const linkPhrase = (container, phrase, sourceLink) => {
    if (!sourceLink) throw new Error(`Missing source link: ${phrase}`);
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const index = node.textContent.indexOf(phrase);
      if (index < 0) continue;
      const tail = node.splitText(index);
      tail.splitText(phrase.length);
      const link = element('a', phrase);
      link.href = sourceLink.href;
      tail.replaceWith(link);
      return;
    }
    throw new Error(`Missing condensed phrase: ${phrase}`);
  };
  linkPhrase(researchEntry, 'University of Coimbra', research.querySelector('a[href="http://www.uc.pt/en"]'));
  for (const sourceLink of document.querySelectorAll('#role-feedzai li a')) {
    linkPhrase(first, text(sourceLink), sourceLink);
  }
  linkPhrase(researchEntry, 'CISUC', research.querySelector('a[href="https://cisuc.dei.uc.pt"]'));
  linkPhrase(researchEntry, 'Aeminium runtime', research.querySelector('a[href="https://github.com/organizations/AEminium"]'));
  linkPhrase(internEntry, 'UT Austin', internship.querySelector('.entry__org a'));
  linkPhrase(internEntry, 'UT Austin | Portugal', internship.querySelector('p:not(.entry__org) a'));
  academic.append(researchEntry, internEntry);
  second.append(academic);

  second.append(element('h2', 'Publications'));
  const publications = element('div', '', 'publications');
  for (const original of document.querySelectorAll('#publications > .publication')) {
    const article = element('article');
    const title = original.querySelector('h3 a').cloneNode(true);
    const citation = element('span');
    citation.append(title, document.createTextNode(` — ${summary(original)}`));
    article.append(citation, original.querySelector('.publication__dates').cloneNode(true));
    publications.append(article);
  }
  second.append(publications);
  second.append(element('h2', 'Expertise'), document.querySelector('#expertise .expertise-columns').cloneNode(true));

  const supporting = element('div', '', 'supporting');
  const left = element('div');
  const right = element('div');
  left.append(element('h2', 'Education'));
  const education = element('div', '', 'education');
  const entries = [...document.querySelectorAll('.section--education > .entry')];
  for (const original of entries) {
    const article = element('article');
    article.append(heading(text(original.querySelector('h3')), text(original.querySelector('.entry__header > span'))));
    const institution = original.querySelector('.entry__org').cloneNode(true);
    institution.className = 'degree__institution';
    article.append(institution);
    const score = original.querySelector('.degree__score');
    if (score) {
      const shortScore = score.cloneNode(true);
      shortScore.querySelector('.grade__label').textContent = 'ECTS average';
      article.append(shortScore);
    }
    const thesis = original.querySelector('.degree__thesis');
    if (thesis) {
      const subsection = element('div', '', 'degree__thesis');
      const thesisTitle = element('h4', 'Thesis: ', 'degree__thesis-title');
      thesisTitle.append(thesis.querySelector('.degree__thesis-title a').cloneNode(true));
      subsection.append(
        thesisTitle,
        thesis.querySelector('.degree__score').cloneNode(true),
      );
      article.append(subsection);
    }
    education.append(article);
  }
  left.append(education);
  const references = element('div', '', 'references');
  for (const original of document.querySelectorAll('#references > .reference')) {
    const article = element('article');
    article.append(original.querySelector('h3').cloneNode(true));
    const relationship = original.querySelectorAll('p')[1];
    article.append(relationship.cloneNode(true), original.querySelector('.reference__contact').cloneNode(true));
    references.append(article);
  }

  right.append(element('h2', 'Other Interests'));
  const interests = element('div', '', 'interests');
  const biology = element('article');
  const biologySource = document.getElementById('interest-biology');
  const biologyCopy = element('p');
  biologyCopy.append(biologySource.querySelector('.entry__org a').cloneNode(true), ` · ${summary(biologySource)}`);
  biology.append(heading('Essential Molecular Biology', text(biologySource.querySelector('.entry__header > span'))), biologyCopy);
  linkPhrase(biology.querySelector('h3'), 'Essential Molecular Biology', biologySource.querySelector('.entry__header h3 a'));
  const service = element('article');
  const serviceSource = document.getElementById('interest-service');
  service.append(heading(text(serviceSource.querySelector('h3')), text(serviceSource.querySelector('.entry__header > span'))));
  service.append(...Array.from(serviceSource.querySelectorAll(':scope > p'), (paragraph) => paragraph.cloneNode(true)));
  const boardgames = element('article');
  const boardgamesSource = document.getElementById('interest-boardgames');
  boardgames.append(heading(text(boardgamesSource.querySelector('h3')), text(boardgamesSource.querySelector('.entry__header > span'))));
  const boardgamesCopy = element('p', summary(boardgamesSource));
  linkPhrase(boardgamesCopy, 'Grupo de Boardgamers do Porto', boardgamesSource.querySelector('a[href="https://boardgamersporto.com/"]'));
  linkPhrase(boardgamesCopy, 'InvictaCon 2026', boardgamesSource.querySelector('a[href*="invictacon"]'));
  boardgames.append(boardgamesCopy);
  interests.append(biology, service, boardgames);
  left.append(element('h2', text(document.querySelector('#awards > h2'))));
  const awards = element('div', '', 'awards');
  for (const original of document.querySelectorAll('#awards > .award')) {
    const article = element('article');
    article.append(original.querySelector('h3').cloneNode(true), original.querySelector('ul').cloneNode(true));
    awards.append(article);
  }
  left.append(awards, element('h2', 'Languages'), element('p', 'Portuguese: C2 · English: C2 (CEFR; all skills).'));
  right.append(interests, element('h2', 'References Available For Contact'), references);
  supporting.append(left, right);
  second.append(supporting);

  // Build first, then replace: an incomplete summary fails without removing the
  // original CV, and all content remains escaped through textContent.
  for (const stylesheet of document.querySelectorAll('link[rel="stylesheet"]')) {
    if (!stylesheet.getAttribute('href').endsWith('fontelo-embedded.css')) stylesheet.disabled = true;
  }
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = 'css/condensed.css';
  document.head.append(stylesheet);
  document.title = `${name} | Two-page CV`;
  document.body.replaceChildren(first, second);
  document.documentElement.dataset.cvRendered = 'condensed';
})();
