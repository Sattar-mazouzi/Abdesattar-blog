export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'type'
  | 'string'
  | 'comment'
  | 'number'
  | 'function'
  | 'punctuation';

export interface CodeToken {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  'export',
  'import',
  'from',
  'type',
  'interface',
  'class',
  'implements',
  'extends',
  'function',
  'const',
  'let',
  'var',
  'return',
  'switch',
  'case',
  'default',
  'if',
  'else',
  'elseif',
  'while',
  'for',
  'end',
  'break',
  'continue',
  'new',
  'using',
  'await',
  'async',
  'public',
  'private',
  'readonly',
  'static',
  'volatile',
  'inline',
  'constexpr',
  'sizeof',
  'struct',
  'enum',
  'typedef',
  'include',
  'define',
  'use',
  'pub',
  'impl',
  'fn',
  'mut',
  'self',
  'true',
  'false',
  'null',
  'NULL',
  'nullptr',
  'undefined',
  'as',
  'in',
  'of'
]);

const TYPES = new Set([
  'void',
  'int',
  'float',
  'double',
  'char',
  'bool',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'size_t',
  'string',
  'number',
  'boolean',
  'TickType_t',
  'BaseType_t',
  'TaskHandle_t',
  'StaticTask_t',
  'StackType_t',
  'can_frame',
  'k_msgq',
  'device',
  'EMSInput',
  'EMSCommand',
  'FuzzyController',
  'PowerSplitResult'
]);

export function tokenizeCodeLine(line: string, language: string): CodeToken[] {
  const lang = language.toLowerCase();

  // Preprocessor directives in C / C++
  if ((lang === 'c' || lang === 'cpp' || lang === 'c++') && line.trimStart().startsWith('#')) {
    return [{ kind: 'keyword', value: line }];
  }

  if (lang === 'http') {
    if (line.startsWith('#')) {
      return [{ kind: 'comment', value: line }];
    }
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && !line.startsWith('HTTP/')) {
      return [
        { kind: 'keyword', value: line.slice(0, colonIdx + 1) },
        { kind: 'string', value: line.slice(colonIdx + 1) }
      ];
    }
    return [{ kind: 'type', value: line }];
  }

  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comments: //, #, or % (MATLAB)
    if (
      (line[i] === '/' && line[i + 1] === '/') ||
      ((lang === 'bash' || lang === 'sh' || lang === 'yaml' || lang === 'python') && line[i] === '#') ||
      (lang === 'matlab' && line[i] === '%')
    ) {
      tokens.push({ kind: 'comment', value: line.slice(i) });
      break;
    }

    // Block comments /* ... */ on single line
    if (line[i] === '/' && line[i + 1] === '*') {
      const endIdx = line.indexOf('*/', i + 2);
      const sliceEnd = endIdx === -1 ? line.length : endIdx + 2;
      tokens.push({ kind: 'comment', value: line.slice(i, sliceEnd) });
      i = sliceEnd;
      continue;
    }

    // Strings: ', ", `
    if (line[i] === "'" || line[i] === '"' || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: 'string', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers (including hex 0x...)
    if (/\d/.test(line[i]) && (i === 0 || !/[a-zA-Z_$]/.test(line[i - 1]))) {
      let j = i;
      if (line[i] === '0' && (line[i + 1] === 'x' || line[i + 1] === 'X')) {
        j += 2;
        while (j < line.length && /[0-9a-fA-F_]/.test(line[j])) {
          j++;
        }
      } else {
        while (j < line.length && /[\d._fFuUlL]/.test(line[j])) {
          j++;
        }
      }
      tokens.push({ kind: 'number', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers & Keywords
    if (/[a-zA-Z_$]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_$]/.test(line[j])) {
        j++;
      }
      const word = line.slice(i, j);
      if (KEYWORDS.has(word)) {
        tokens.push({ kind: 'keyword', value: word });
      } else if (TYPES.has(word) || /^[A-Z][a-zA-Z0-9_]+$/.test(word)) {
        tokens.push({ kind: 'type', value: word });
      } else if (line[j] === '(') {
        tokens.push({ kind: 'function', value: word });
      } else {
        tokens.push({ kind: 'plain', value: word });
      }
      i = j;
      continue;
    }

    // Punctuation
    if (/[{}()[\].,:;+-/*=<>&|!?~]/.test(line[i])) {
      tokens.push({ kind: 'punctuation', value: line[i] });
      i++;
      continue;
    }

    let j = i;
    while (j < line.length && /\s/.test(line[j])) {
      j++;
    }
    if (j > i) {
      tokens.push({ kind: 'plain', value: line.slice(i, j) });
      i = j;
    } else {
      tokens.push({ kind: 'plain', value: line[i] });
      i++;
    }
  }

  return tokens;
}

export function tokenClassName(kind: TokenKind): string {
  switch (kind) {
    case 'keyword':
      return 'text-sky-400 font-medium';
    case 'type':
      return 'text-amber-300';
    case 'string':
      return 'text-emerald-400';
    case 'comment':
      return 'text-slate-500 italic';
    case 'number':
      return 'text-violet-300';
    case 'function':
      return 'text-blue-300';
    case 'punctuation':
      return 'text-slate-400';
    default:
      return 'text-slate-100';
  }
}
