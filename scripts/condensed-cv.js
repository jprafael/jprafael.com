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
    article.append(
      heading(text(source.querySelector('h3')), text(source.querySelector('.entry__header > span'))),
      element('p', text(source.querySelector('.entry__org')), 'org'),
      element('p', summary(source)),
    );
    return article;
  };
  const project = (source) => {
    const article = element('article', '', 'project');
    article.dataset.sourceId = source.id;
    article.append(
      heading(text(source.querySelector('h5')), text(source.querySelector('.project__dates')), 'h4'),
      element('p', summary(source)),
      skills(source.querySelector('.project__skills')),
    );
    return article;
  };

  const name = text(document.querySelector('h1'));
  const first = element('section', '', 'sheet');
  const header = element('header');
  const identity = element('div');
  identity.append(
    element('p', text(document.querySelector('.eyebrow')), 'eyebrow'),
    element('h1', name),
    element('p', [...document.querySelectorAll('.hero__meta span')].map(text).join(' · '), 'meta'),
  );
  const contacts = element('div', '', 'contacts');
  for (const original of document.querySelectorAll('.icons a')) {
    const link = element('a', original.getAttribute('href').replace(/^mailto:/, ''));
    link.href = original.href;
    contacts.append(link);
  }
  identity.append(contacts);
  header.append(identity, document.querySelector('.face').cloneNode(true));
  const upperDelta = document.getElementById('role-upper-delta');
  const projects = [...upperDelta.querySelectorAll('.project')];
  first.append(
    header,
    element('p', summary(document.querySelector('main > .section > p')), 'profile'),
    element('h2', 'Work Experience'),
    role(upperDelta),
    element('h2', `Recent projects · ${text(upperDelta.querySelector('.entry__org'))}`),
    ...projects.slice(0, 5).map(project),
    element('footer', `${name} · 1 / 2`),
  );

  const second = element('section', '', 'sheet');
  const label = element('div', '', 'page-label');
  label.append(element('span', name), element('span', 'Professional experience & education'));
  second.append(label, element('h2', `Earlier projects · ${text(upperDelta.querySelector('.entry__org'))}`));
  second.append(...projects.slice(5).map(project), element('h2', 'Additional experience'));
  for (const id of ['role-powercall', 'role-feedzai', 'role-coimbra']) {
    const original = document.getElementById(id);
    second.append(role(original), skills(original.querySelector('.project__skills')));
  }
  second.append(element('h2', 'Education & certification'));
  const education = element('div', '', 'education');
  const entries = [...document.querySelectorAll('.section--education > .entry')];
  const certification = [...document.querySelectorAll('main > .section')]
    .find((section) => text(section.querySelector('h2')) === 'Certifications');
  entries.push(...certification.querySelectorAll('.entry'));
  for (const original of entries) {
    const article = element('article');
    article.append(heading(text(original.querySelector('h3')), text(original.querySelector('.entry__header > span'))));
    const details = [text(original.querySelector('.entry__org'))];
    const courseSkills = original.querySelector('.course__skills');
    if (courseSkills) details.push(text(courseSkills).replace(/^Skills:\s*/, ''));
    const thesis = original.querySelector('#project-thesis');
    if (thesis) {
      details.push(`Thesis: ${text(thesis.querySelector('h5'))}.`);
      details.push(...[...thesis.querySelectorAll('p:not(.project__skills)')].map(text));
    }
    article.append(element('p', details.join(' · '), 'skills'));
    education.append(article);
  }
  second.append(education, element('footer', `${name} · 2 / 2`));

  // Build first, then replace: an incomplete summary fails without removing the
  // original CV, and all content remains escaped through textContent.
  for (const stylesheet of document.querySelectorAll('link[rel="stylesheet"]')) stylesheet.disabled = true;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = 'css/condensed.css';
  document.head.append(stylesheet);
  document.title = `${name} | Two-page CV`;
  document.body.replaceChildren(first, second);
  document.documentElement.dataset.cvRendered = 'condensed';
})();
