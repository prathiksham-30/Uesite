import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const fields = [...block.children].flatMap((row) => [...row.children]);
  const imageFields = fields.filter((field) => field.matches('picture, img')
    || field.querySelector('picture, img'));
  const contentFields = fields.filter((field) => !imageFields.includes(field));
  const [eyebrowField, textField] = contentFields;

  const background = document.createElement('div');
  background.className = 'hero-background';
  const visuals = imageFields.flatMap((field) => {
    const pictures = field.matches('picture')
      ? [field]
      : [...field.querySelectorAll('picture')];
    let images = pictures;
    if (!images.length) {
      images = field.matches('img') ? [field] : [...field.querySelectorAll('img')];
    }
    return images.map((visual) => ({ field, visual }));
  });
  background.dataset.imageCount = visuals.length || 1;
  background.style.setProperty('--hero-image-count', visuals.length || 1);
  const instrumentedFields = new Set();
  visuals.forEach(({ field, visual }, index) => {
    const image = visual.matches('img') ? visual : visual.querySelector('img');
    if (image) {
      image.loading = 'eager';
      if (index === 0) image.fetchPriority = 'high';
      image.alt = '';
    }

    const tile = document.createElement('div');
    tile.className = 'hero-background-image';
    tile.dataset.imageIndex = index;
    if (!instrumentedFields.has(field)) {
      moveInstrumentation(field, tile);
      instrumentedFields.add(field);
    }
    tile.append(visual);
    background.append(tile);
  });

  const content = document.createElement('div');
  content.className = 'hero-content';

  if (eyebrowField?.textContent.trim()) {
    const label = document.createElement('p');
    label.className = 'hero-eyebrow';
    label.textContent = eyebrowField.textContent.trim();
    moveInstrumentation(eyebrowField, label);
    content.append(label);
  }

  const headingSource = textField?.querySelector('h1, h2, h3, h4, h5, h6');
  if (headingSource?.textContent.trim()) {
    const heading = document.createElement('h1');
    heading.textContent = headingSource.textContent.trim();
    moveInstrumentation(headingSource, heading);
    content.append(heading);
  }

  const links = textField ? [...textField.querySelectorAll('a[href]')] : [];
  const descriptionCopy = textField?.cloneNode(true);
  descriptionCopy?.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => heading.remove());
  descriptionCopy?.querySelectorAll('a[href]').forEach((link) => link.remove());
  const paragraphs = descriptionCopy ? [...descriptionCopy.querySelectorAll('p')] : [];
  const descriptions = paragraphs.length
    ? paragraphs.map((paragraph) => paragraph.textContent.trim()).filter(Boolean)
    : [descriptionCopy?.textContent.trim()].filter(Boolean);
  descriptions.forEach((text, index) => {
    const description = document.createElement('p');
    description.className = 'hero-description';
    description.textContent = text;
    if (index === 0) moveInstrumentation(textField, description);
    content.append(description);
  });

  if (links.length) {
    const buttons = document.createElement('div');
    buttons.className = 'hero-buttons';
    links.filter((link) => link.textContent.trim()).forEach((sourceLink) => {
      const button = document.createElement('a');
      button.href = sourceLink.href;
      button.textContent = sourceLink.textContent.trim();
      button.className = 'hero-button';
      if (sourceLink.title) button.title = sourceLink.title;
      moveInstrumentation(sourceLink, button);
      buttons.append(button);
    });
    if (buttons.childElementCount) content.append(buttons);
  }

  block.replaceChildren(background, content);
}
