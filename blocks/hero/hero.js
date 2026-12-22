import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const fields = [...block.children].flatMap((row) => [...row.children]);
  const [imageField, imageAltField, textField, eyebrowField] = fields;

  const background = document.createElement('div');
  background.className = 'hero-background';
  const images = imageField ? [...imageField.querySelectorAll('picture')] : [];
  background.style.setProperty('--hero-image-count', images.length || 1);
  images.forEach((picture, index) => {
    const image = picture.querySelector('img');
    if (image) {
      image.loading = 'eager';
      if (index === 0) image.fetchPriority = 'high';
      if (index === 0 && imageAltField?.textContent.trim()) {
        image.alt = imageAltField.textContent.trim();
      }
    }

    const tile = document.createElement('div');
    tile.className = 'hero-background-image';
    if (index === 0) moveInstrumentation(imageField, tile);
    tile.append(picture);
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
  if (headingSource) {
    const heading = document.createElement('h1');
    heading.textContent = headingSource.textContent.trim();
    moveInstrumentation(headingSource, heading);
    content.append(heading);
  }

  const links = textField ? [...textField.querySelectorAll('a[href]')] : [];
  const descriptionSources = textField
    ? [...textField.querySelectorAll('p')].filter((paragraph) => !paragraph.querySelector('a[href]'))
    : [];
  descriptionSources.forEach((paragraph) => {
    const description = document.createElement('p');
    description.className = 'hero-description';
    description.textContent = paragraph.textContent.trim();
    moveInstrumentation(paragraph, description);
    if (description.textContent) content.append(description);
  });

  if (links.length) {
    const buttons = document.createElement('div');
    buttons.className = 'hero-buttons';
    links.forEach((sourceLink) => {
      const button = document.createElement('a');
      button.href = sourceLink.href;
      button.textContent = sourceLink.textContent.trim();
      button.className = 'hero-button';
      if (sourceLink.title) button.title = sourceLink.title;
      moveInstrumentation(sourceLink, button);
      buttons.append(button);
    });
    content.append(buttons);
  }

  if (!headingSource && !descriptionSources.length && !links.length && textField) {
    moveInstrumentation(textField, content);
    while (textField.firstChild) content.append(textField.firstChild);
  }

  block.replaceChildren(background, content);
}
