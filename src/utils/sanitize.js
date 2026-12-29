/**
 * Allowlist HTML Sanitizer for Portfolio v3
 * Supports editorial article elements including figure, figcaption, loading,
 * decoding, explicit dimensions, and rel="noopener noreferrer" on external links.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'em', 'u', 'b', 'i', 'ul', 'ol', 'li',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'code', 'pre',
  'a', 'img', 'figure', 'figcaption', 'div', 'span', 'hr',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  's', 'sub', 'sup', 'mark', 'del', 'ins', 'small', 'time'
]);

const ALLOWED_ATTRIBUTES = new Set([
  'href', 'src', 'alt', 'title', 'class', 'id',
  'target', 'rel', 'width', 'height', 'loading', 'decoding',
  'colspan', 'rowspan', 'datetime'
]);

const URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

function isSafeURL(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#') || trimmed.startsWith('./')) {
    return !trimmed.startsWith('//');
  }
  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://ayanshp.dev';
    const parsed = new URL(trimmed, base);
    return URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

function unwrapElement(element) {
  const parent = element.parentNode;
  if (!parent) return;
  while (element.firstChild) {
    parent.insertBefore(element.firstChild, element);
  }
  element.remove();
}

function sanitizeElement(element) {
  const tagName = element.tagName.toLowerCase();

  if (tagName === 'script' || tagName === 'style' || tagName === 'iframe' || tagName === 'object' || tagName === 'embed') {
    element.remove();
    return;
  }

  if (!ALLOWED_TAGS.has(tagName)) {
    unwrapElement(element);
    return;
  }

  const attrs = Array.from(element.attributes);
  for (const attr of attrs) {
    const attrName = attr.name.toLowerCase();

    if (!ALLOWED_ATTRIBUTES.has(attrName)) {
      element.removeAttribute(attr.name);
      continue;
    }

    if (attrName === 'href' || attrName === 'src') {
      if (!isSafeURL(attr.value)) {
        element.removeAttribute(attr.name);
      }
    } else if (attrName === 'loading') {
      if (attr.value !== 'lazy' && attr.value !== 'eager') {
        element.removeAttribute(attr.name);
      }
    } else if (attrName === 'decoding') {
      if (attr.value !== 'async' && attr.value !== 'sync' && attr.value !== 'auto') {
        element.removeAttribute(attr.name);
      }
    } else if (attrName === 'target' && attr.value === '_blank') {
      element.setAttribute('rel', 'noopener noreferrer');
    }
  }

  if (tagName === 'a' && element.getAttribute('target') === '_blank') {
    element.setAttribute('rel', 'noopener noreferrer');
  }

  sanitizeNode(element);
}

function sanitizeNode(node) {
  const children = Array.from(node.childNodes);
  for (const child of children) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      sanitizeElement(child);
    } else if (child.nodeType === Node.TEXT_NODE) {
      continue;
    } else {
      child.remove();
    }
  }
}

/**
 * Sanitize an HTML string against the strict allowlist.
 * @param {string} html
 * @returns {string}
 */
export function sanitizeHTML(html) {
  if (!html || typeof html !== 'string') return '';
  if (typeof document === 'undefined') return '';

  const template = document.createElement('template');
  template.innerHTML = html;
  sanitizeNode(template.content);
  return template.innerHTML;
}
