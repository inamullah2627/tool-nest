export type HtmlHighlightKind =
  | "text"
  | "tag"
  | "attribute"
  | "string"
  | "comment"
  | "entity"
  | "template"
  | "punctuation";

export interface HtmlHighlightToken {
  value: string;
  kind: HtmlHighlightKind;
}

const templateClosers: Record<string, string> = {
  "{{": "}}",
  "{%": "%}",
  "<%": "%>",
  "<?": "?>",
};

export function highlightHtmlLines(input: string): HtmlHighlightToken[][] {
  const tokens = tokenizeHtml(input);
  const lines: HtmlHighlightToken[][] = [[]];
  for (const token of tokens) {
    const parts = token.value.split("\n");
    parts.forEach((part, index) => {
      if (part) lines.at(-1)!.push({ ...token, value: part });
      if (index < parts.length - 1) lines.push([]);
    });
  }
  return lines;
}

export function tokenizeHtml(input: string): HtmlHighlightToken[] {
  const tokens: HtmlHighlightToken[] = [];
  let index = 0;
  const push = (value: string, kind: HtmlHighlightKind) => {
    if (value) tokens.push({ value, kind });
  };

  while (index < input.length) {
    if (input.startsWith("<!--", index)) {
      const end = input.indexOf("-->", index + 4);
      const next = end < 0 ? input.length : end + 3;
      push(input.slice(index, next), "comment");
      index = next;
      continue;
    }

    const opener = Object.keys(templateClosers).find((value) =>
      input.startsWith(value, index),
    );
    if (opener) {
      const closer = templateClosers[opener];
      const end = input.indexOf(closer, index + opener.length);
      const next = end < 0 ? input.length : end + closer.length;
      push(input.slice(index, next), "template");
      index = next;
      continue;
    }

    if (input[index] === "<") {
      const end = findTagEnd(input, index + 1);
      if (end >= 0) {
        tokenizeTag(input.slice(index, end + 1), push);
        index = end + 1;
        continue;
      }
    }

    if (input[index] === "&") {
      const entity = input
        .slice(index)
        .match(/^&(?:#\d+|#x[\da-f]+|[a-z][\da-z]+);/iu)?.[0];
      if (entity) {
        push(entity, "entity");
        index += entity.length;
        continue;
      }
    }

    let next = index + 1;
    while (
      next < input.length &&
      input[next] !== "<" &&
      input[next] !== "&" &&
      !Object.keys(templateClosers).some((value) =>
        input.startsWith(value, next),
      )
    )
      next += 1;
    push(input.slice(index, next), "text");
    index = next;
  }
  return tokens;
}

function findTagEnd(input: string, start: number) {
  let quote = "";
  for (let index = start; index < input.length; index += 1) {
    const character = input[index];
    if (quote) {
      if (character === quote) quote = "";
    } else if (character === '"' || character === "'") quote = character;
    else if (character === ">") return index;
  }
  return -1;
}

function tokenizeTag(
  tag: string,
  push: (value: string, kind: HtmlHighlightKind) => void,
) {
  if (/^<!/u.test(tag)) {
    push(tag, "comment");
    return;
  }
  let index = 0;
  let expectsTagName = true;
  while (index < tag.length) {
    const rest = tag.slice(index);
    const whitespace = rest.match(/^\s+/u)?.[0];
    if (whitespace) {
      push(whitespace, "text");
      index += whitespace.length;
      continue;
    }
    const character = tag[index];
    if (character === '"' || character === "'") {
      let end = index + 1;
      while (end < tag.length && tag[end] !== character) end += 1;
      end = Math.min(end + 1, tag.length);
      push(tag.slice(index, end), "string");
      index = end;
      continue;
    }
    const name = rest.match(/^[A-Za-z_:@][\w:.-]*/u)?.[0];
    if (name) {
      push(name, expectsTagName ? "tag" : "attribute");
      expectsTagName = false;
      index += name.length;
      continue;
    }
    if (character === "<" || character === "/") expectsTagName = true;
    push(character, "punctuation");
    index += 1;
  }
}
