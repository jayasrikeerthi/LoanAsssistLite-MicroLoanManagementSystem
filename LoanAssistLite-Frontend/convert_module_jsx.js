import fs from 'fs';
import path from 'path';

const projectRoot = process.cwd();
const modulesDir = path.join(projectRoot, 'src', 'app', 'components', 'modules');

function findMatching(text, start, openChar, closeChar) {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escape = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (c === '\\') {
      escape = true;
      continue;
    }
    if (inSingle) {
      if (c === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (c === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (c === '`') inTemplate = false;
      continue;
    }
    if (c === "'") {
      inSingle = true;
      continue;
    }
    if (c === '"') {
      inDouble = true;
      continue;
    }
    if (c === '`') {
      inTemplate = true;
      continue;
    }
    if (c === openChar) depth += 1;
    else if (c === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitProps(objText) {
  const props = [];
  let current = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escape = false;

  for (const c of objText) {
    if (escape) {
      current += c;
      escape = false;
      continue;
    }
    if (c === '\\') {
      current += c;
      escape = true;
      continue;
    }
    if (inSingle) {
      current += c;
      if (c === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      current += c;
      if (c === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      current += c;
      if (c === '`') inTemplate = false;
      continue;
    }
    if (c === "'") {
      current += c;
      inSingle = true;
      continue;
    }
    if (c === '"') {
      current += c;
      inDouble = true;
      continue;
    }
    if (c === '`') {
      current += c;
      inTemplate = true;
      continue;
    }
    if (c === '{' || c === '[' || c === '(') depth += 1;
    else if (c === '}' || c === ']' || c === ')') depth -= 1;
    if (c === ',' && depth === 0) {
      props.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }
  if (current.trim()) props.push(current.trim());
  return props;
}

function parseProp(entry) {
  const colonIndex = entry.indexOf(':');
  if (colonIndex === -1) {
    return [entry.trim(), null];
  }
  const name = entry.slice(0, colonIndex).trim();
  const value = entry.slice(colonIndex + 1).trim();
  return [name, value];
}

function isStringLiteral(value) {
  return (value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"));
}

function isBooleanLiteral(value) {
  return value === 'true' || value === 'false';
}

function convertTag(tagText) {
  const tag = tagText.trim();
  if (tag.startsWith('"') || tag.startsWith("'")) {
    return tag.slice(1, -1);
  }
  return tag;
}

function convertArray(arrayText) {
  const elements = [];
  let current = '';
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escape = false;

  for (const c of arrayText) {
    if (escape) {
      current += c;
      escape = false;
      continue;
    }
    if (c === '\\') {
      current += c;
      escape = true;
      continue;
    }
    if (inSingle) {
      current += c;
      if (c === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      current += c;
      if (c === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      current += c;
      if (c === '`') inTemplate = false;
      continue;
    }
    if (c === "'") {
      current += c;
      inSingle = true;
      continue;
    }
    if (c === '"') {
      current += c;
      inDouble = true;
      continue;
    }
    if (c === '`') {
      current += c;
      inTemplate = true;
      continue;
    }
    if (c === '{' || c === '[' || c === '(') depth += 1;
    else if (c === '}' || c === ']' || c === ')') depth -= 1;
    if (c === ',' && depth === 0) {
      if (current.trim()) elements.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }
  if (current.trim()) elements.push(current.trim());

  return elements.map((element) => {
    if (element.startsWith('jsx(') || element.startsWith('jsxs(')) {
      return convertJsxCall(element);
    }
    if (isStringLiteral(element)) {
      return element.slice(1, -1);
    }
    return `{${element}}`;
  }).join('');
}

function convertChildren(value) {
  const trimmed = value.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return convertArray(trimmed.slice(1, -1));
  }
  if (trimmed.startsWith('jsx(') || trimmed.startsWith('jsxs(')) {
    return convertJsxCall(trimmed);
  }
  if (isStringLiteral(trimmed)) {
    return trimmed.slice(1, -1);
  }
  return `{${trimmed}}`;
}

function buildAttributes(props) {
  const parts = [];
  for (const [name, value] of Object.entries(props)) {
    if (name === 'children' || name === 'key') continue;
    if (value === null) {
      parts.push(name);
    } else if (isStringLiteral(value)) {
      parts.push(`${name}=${value}`);
    } else if (isBooleanLiteral(value)) {
      if (value === 'true') parts.push(name);
      else parts.push(`${name}={${value}}`);
    } else {
      parts.push(`${name}={${value}}`);
    }
  }
  return parts.join(' ');
}

function convertJsxCall(callText) {
  const prefix = callText.startsWith('jsx(') ? 'jsx(' : 'jsxs(';
  if (!callText.endsWith(')')) {
    return callText;
  }
  const inner = callText.slice(prefix.length, -1).trim();
  let commaIndex = -1;
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escape = false;

  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (c === '\\') {
      escape = true;
      continue;
    }
    if (inSingle) {
      if (c === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (c === '"') inDouble = false;
      continue;
    }
    if (inTemplate) {
      if (c === '`') inTemplate = false;
      continue;
    }
    if (c === "'") { inSingle = true; continue; }
    if (c === '"') { inDouble = true; continue; }
    if (c === '`') { inTemplate = true; continue; }
    if (c === '{' || c === '[' || c === '(') depth += 1;
    else if (c === '}' || c === ']' || c === ')') depth -= 1;
    if (c === ',' && depth === 0) {
      commaIndex = i;
      break;
    }
  }
  if (commaIndex === -1) return callText;

  const tag = inner.slice(0, commaIndex).trim();
  let propsText = inner.slice(commaIndex + 1).trim();
  if (propsText.startsWith('{') && propsText.endsWith('}')) {
    propsText = propsText.slice(1, -1).trim();
  }

  const props = {};
  const entries = splitProps(propsText);
  for (const entry of entries) {
    if (!entry) continue;
    const [name, value] = parseProp(entry);
    props[name] = value === undefined ? null : value;
  }

  const attrs = buildAttributes(props);
  const tagName = convertTag(tag);
  let openTag;
  let closeTag;
  if (tagName === 'Fragment') {
    openTag = '<>';
    closeTag = '</>';
  } else {
    openTag = `<${tagName}${attrs ? ' ' + attrs : ''}>`;
    closeTag = `</${tagName}>`;
  }

  if (!('children' in props)) {
    if (tagName === 'Fragment') return '<></>';
    return `<${tagName}${attrs ? ' ' + attrs : ''} />`;
  }

  const childContent = convertChildren(props.children);
  return `${openTag}${childContent}${closeTag}`;
}

function transformFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf-8');
  let result = '';
  let lastIndex = 0;
  const regex = /\b(jsxs|jsx)\(/g;
  let match;
  let changed = false;

  while ((match = regex.exec(code)) !== null) {
    const start = match.index;
    const end = findMatching(code, match.index + match[1].length, '(', ')');
    if (end === -1) break;
    result += code.slice(lastIndex, start);
    const callText = code.slice(start, end + 1);
    const converted = convertJsxCall(callText);
    result += converted;
    if (converted !== callText) changed = true;
    lastIndex = end + 1;
  }
  result += code.slice(lastIndex);

  if (changed) {
    fs.writeFileSync(filePath, result, 'utf-8');
  }
  return changed;
}

function main() {
  const files = fs.readdirSync(modulesDir).filter((name) => name.endsWith('.jsx'));
  const converted = [];
  for (const file of files) {
    const fullPath = path.join(modulesDir, file);
    if (transformFile(fullPath)) {
      converted.push(file);
    }
  }
  if (converted.length === 0) {
    console.log('No module files converted.');
  } else {
    console.log('Converted module files:');
    for (const file of converted) console.log(file);
  }
}

main();
