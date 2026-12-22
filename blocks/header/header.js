import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const isDesktop = window.matchMedia('(min-width: 900px)');

function closeAllDropdowns(sections) {
  sections?.querySelectorAll('.nav-drop-toggle').forEach((button) => {
    const item = button.closest('li');
    const submenu = item.querySelector(':scope > ul');
    button.setAttribute('aria-expanded', 'false');
    item.setAttribute('aria-expanded', 'false');
    submenu.hidden = true;
  });
}

function setMenuExpanded(nav, button, expanded) {
  nav.setAttribute('aria-expanded', String(expanded));
  button.setAttribute('aria-expanded', String(expanded));
  button.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
  document.body.style.overflowY = expanded && !isDesktop.matches ? 'hidden' : '';
}

/**
 * Loads and decorates the header navigation.
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Primary navigation');
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  ['brand', 'sections', 'tools'].forEach((className, index) => {
    const section = nav.children[index];
    if (section) section.classList.add(`nav-${className}`);
  });

  const navBrand = nav.querySelector('.nav-brand');
  const brandLink = navBrand?.querySelector('a');
  if (brandLink) {
    brandLink.classList.remove('button', 'primary', 'secondary', 'accent');
    brandLink.closest('.button-container')?.classList.remove('button-container');
    brandLink.classList.add('nav-wordmark');
    if (brandLink.querySelector('img')) brandLink.classList.add('has-brand-image');
  }

  const navTools = nav.querySelector('.nav-tools');
  const cta = navTools?.querySelector('a');
  if (cta) {
    cta.classList.remove('button', 'primary', 'secondary', 'accent');
    cta.classList.add('nav-cta');
  }

  const navSections = nav.querySelector('.nav-sections');
  navSections?.querySelectorAll('.default-content-wrapper > ul > li').forEach((item, index) => {
    const submenu = item.querySelector(':scope > ul');
    if (!submenu) return;

    const label = item.querySelector(':scope > p, :scope > a')?.textContent.trim() || 'submenu';
    const toggle = document.createElement('button');
    const submenuId = `nav-submenu-${index}`;
    toggle.type = 'button';
    toggle.className = 'nav-drop-toggle';
    toggle.setAttribute('aria-label', `Toggle ${label}`);
    toggle.setAttribute('aria-controls', submenuId);
    toggle.setAttribute('aria-expanded', 'false');
    submenu.id = submenuId;
    submenu.hidden = true;
    item.classList.add('nav-drop');
    item.setAttribute('aria-expanded', 'false');
    item.insertBefore(toggle, submenu);

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      closeAllDropdowns(navSections);
      if (!expanded) {
        toggle.setAttribute('aria-expanded', 'true');
        item.setAttribute('aria-expanded', 'true');
        submenu.hidden = false;
      }
    });
  });

  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  const menuButton = document.createElement('button');
  menuButton.type = 'button';
  menuButton.setAttribute('aria-controls', 'nav');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  const hamburgerIcon = document.createElement('span');
  hamburgerIcon.className = 'nav-hamburger-icon';
  menuButton.append(hamburgerIcon);
  hamburger.append(menuButton);
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  menuButton.addEventListener('click', () => {
    const expanded = nav.getAttribute('aria-expanded') === 'true';
    setMenuExpanded(nav, menuButton, !expanded);
  });

  nav.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const expandedDropdown = nav.querySelector('.nav-drop-toggle[aria-expanded="true"]');
    if (expandedDropdown) {
      closeAllDropdowns(navSections);
      expandedDropdown.focus();
    } else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      setMenuExpanded(nav, menuButton, false);
      menuButton.focus();
    }
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeAllDropdowns(navSections);
  });

  nav.addEventListener('focusout', (event) => {
    if (nav.contains(event.relatedTarget)) return;
    closeAllDropdowns(navSections);
    if (!isDesktop.matches) setMenuExpanded(nav, menuButton, false);
  });

  document.addEventListener('click', (event) => {
    if (nav.contains(event.target)) return;
    closeAllDropdowns(navSections);
    if (!isDesktop.matches) setMenuExpanded(nav, menuButton, false);
  });

  isDesktop.addEventListener('change', () => {
    setMenuExpanded(nav, menuButton, false);
    closeAllDropdowns(navSections);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
