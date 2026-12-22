export interface Token {
  readonly kind: "name" | "number" | "symbol" | "end";
  readonly text: string;
  readonly line: number;
}

const COMMENT = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;
const TOKEN =
  /\s+|([A-Za-z_]\w*)|(0[xX][0-9a-fA-F]+[uU]?|(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?[uUfF]?)|(<<=|>>=|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||\^\^|[-+*/%&|^]=|[-+*/%&|^~!<>=?:;,.(){}[\]])/y;
const DIRECTIVE = /^\s*#\s*(\w+)\s*(.*)$/;

/** Blanks comments but keeps their line breaks, so errors still name the right line. */
function withoutComments(source: string): string {
  return source.replace(COMMENT, (comment) => comment.replace(/[^\n]/g, " "));
}

/**
 * Resolves `#define NAME`, `#ifdef`, `#ifndef`, `#else` and `#endif`. The shaders use names only as
 * switches, so macros with a value are refused instead of being dropped without a word.
 */
function preprocess(source: string): string {
  const defined = new Set<string>();
  const branches: boolean[] = [];
  const kept = withoutComments(source)
    .split("\n")
    .map((line) => {
      const directive = line.match(DIRECTIVE);
      if (!directive) return branches.every(Boolean) ? line : "";
      const [, command, rest = ""] = directive;
      const name = rest.trim();
      switch (command) {
        case "define":
          if (/\s|\(/.test(name)) throw new Error(`Unsupported macro: #define ${name}`);
          if (branches.every(Boolean)) defined.add(name);
          break;
        case "ifdef":
          branches.push(defined.has(name));
          break;
        case "ifndef":
          branches.push(!defined.has(name));
          break;
        case "else":
          branches.push(!branches.pop());
          break;
        case "endif":
          branches.pop();
          break;
        default:
          throw new Error(`Unsupported directive: #${command}`);
      }
      return "";
    });
  if (branches.length > 0) throw new Error("Unclosed #ifdef in shader");
  return kept.join("\n");
}

export function tokenize(source: string): Token[] {
  const text = preprocess(source);
  const tokens: Token[] = [];
  let line = 1;
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const start = TOKEN.lastIndex;
    const match = TOKEN.exec(text);
    if (!match) throw new Error(`Unexpected character "${text[start]}" on line ${line}`);
    const [whole, name, number, symbol] = match;
    if (name !== undefined) tokens.push({ kind: "name", text: name, line });
    else if (number !== undefined) tokens.push({ kind: "number", text: number, line });
    else if (symbol !== undefined) tokens.push({ kind: "symbol", text: symbol, line });
    else line += whole.split("\n").length - 1;
  }
  tokens.push({ kind: "end", text: "", line });
  return tokens;
}
