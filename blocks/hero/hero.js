import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const fields = [...block.children].flatMap((row) => [...row.children]);
  const [imageField, eyebrowField, headingField, descriptionField] = fields;

  const background = document.createElement('div');
  background.className = 'hero-background';
  const picture = imageField?.querySelector('picture');
  const image = picture?.querySelector('img') || imageField?.querySelector('img');
  if (image) {
    image.loading = 'eager';
    image.fetchPriority = 'high';
    image.alt = '';
    const tile = document.createElement('div');
    tile.className = 'hero-background-image';
    moveInstrumentation(imageField, tile);
    tile.append(picture || image);
    background.append(tile);
  }

  const content = document.createElement('div');
  content.className = 'hero-content';

  if (eyebrowField?.textContent.trim()) {
    const label = document.createElement('p');
    label.className = 'hero-eyebrow';
    label.textContent = eyebrowField.textContent.trim();
    moveInstrumentation(eyebrowField, label);
    content.append(label);
  }

  if (headingField?.textContent.trim()) {
    const heading = document.createElement('h1');
    heading.textContent = headingField.textContent.trim();
    moveInstrumentation(headingField, heading);
    content.append(heading);
  }

  const links = descriptionField ? [...descriptionField.querySelectorAll('a[href]')] : [];
  const descriptionCopy = descriptionField?.cloneNode(true);
  descriptionCopy?.querySelectorAll('a[href]').forEach((link) => link.remove());
  const paragraphs = descriptionCopy ? [...descriptionCopy.querySelectorAll('p')] : [];
  const descriptions = paragraphs.length
    ? paragraphs.map((paragraph) => paragraph.textContent.trim()).filter(Boolean)
    : [descriptionCopy?.textContent.trim()].filter(Boolean);
  descriptions.forEach((text, index) => {
    const description = document.createElement('p');
    description.className = 'hero-description';
    description.textContent = text;
    if (index === 0) moveInstrumentation(descriptionField, description);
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
