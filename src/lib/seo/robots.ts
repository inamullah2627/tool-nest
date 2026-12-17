export const presets = [
  "General Website",
  "WordPress",
  "Blogger",
  "Custom Configuration",
] as const;
export type Rule = {
  directive: "Allow" | "Disallow";
  path: string;
  presetDefault?: boolean;
};
export type Group = {
  agent: string;
  custom: string;
  rules: Rule[];
  delay: string;
};
export function group(agent: string): Group {
  return {
    agent,
    custom: "",
    delay: "",
    rules: agent === "*" ? [] : [{ directive: "Disallow", path: "" }],
  };
}
export function initial(preset: (typeof presets)[number] = presets[0]) {
  const all = group("*");
  if (preset === "WordPress" || preset === "Blogger") {
    const wp = preset === "WordPress";
    all.rules = [
      { directive: "Disallow", path: wp ? "/wp-admin/" : "/search" },
      wp
        ? { directive: "Allow", path: "/wp-admin/admin-ajax.php" }
        : { directive: "Allow", path: "/", presetDefault: true },
    ];
  }
  return {
    preset,
    website: "",
    block: false,
    groups: [all],
    sitemaps: all.rules.length ? [""] : ([] as string[]),
    comment: "",
  };
}
const unsafeValue = /[\p{Cc}\s#\\]/u;
export function origin(value: string) {
  if (!/^https?:\/\/[^/\s]/i.test(value) || unsafeValue.test(value)) return "";
  try {
    const u = new URL(value);
    return u.username || u.password ? "" : u.origin;
  } catch {
    return "";
  }
}
export const agentName = (g: Group) =>
  g.agent === "custom" ? g.custom : g.agent;
export function generate(config: ReturnType<typeof initial>) {
  const invalidRules = new Set<Rule>();
  const errors: string[] = [],
    warnings = new Set<string>(),
    agents = new Set<string>(),
    sections: string[] = [];
  if (config.website && !origin(config.website))
    errors.push("Enter an absolute HTTP or HTTPS website URL.");
  const comments = config.comment
    .split(/[\r\n\u2028\u2029]+/)
    .map((s) => s.trim().replace(/^#+\s*/, ""))
    .filter(Boolean);
  if (comments.length) sections.push(comments.map((c) => "# " + c).join("\n"));
  config.groups.forEach((g, i) => {
    const name = agentName(g),
      key = name.toLowerCase();
    if (i && !/^[a-z_-]+$/i.test(name)) {
      errors.push(
        "Group " +
          (i + 1) +
          " needs a crawler token using letters, underscores or hyphens.",
      );
      return;
    }
    if (agents.has(key))
      errors.push("Merge duplicate groups for " + name + ".");
    agents.add(key);
    const lines = ["User-agent: " + name],
      seen = new Map<string, string>();
    if (!i && config.block) {
      seen.set("/", "Disallow");
      lines.push("Disallow: /");
      warnings.add(
        "The wildcard group blocks crawling except for more specific rules.",
      );
    }
    let row = 0;
    g.rules.forEach((rule) => {
      if (config.block && rule.presetDefault) return;
      row++;
      const { directive, path } = rule;
      if (!path) {
        warnings.add(name + ": Empty rules have no effect.");
        return;
      }
      if (!path.startsWith("/") || unsafeValue.test(path) || /\$./.test(path)) {
        invalidRules.add(rule);
        errors.push(
          name +
            " rule " +
            row +
            ": Start with /, remove control characters and encode spaces or #. Use $ only at the end.",
        );
        return;
      }
      if (seen.has(path)) {
        if (seen.get(path) !== directive) {
          invalidRules.add(rule);
          errors.push(name + ": Conflicting rules for " + path);
        } else warnings.add(name + ": Duplicate rule omitted for " + path);
        return;
      }
      seen.set(path, directive);
      if (directive === "Disallow") {
        if (/^\/\**$/.test(path))
          warnings.add(
            name +
              ": This blocks all crawling unless a more specific exception applies. Review before publishing.",
          );
        if (/\.(css|js)\b|\/(assets|static|images)\//i.test(path))
          warnings.add(
            "Blocking rendering resources can affect how crawlers see your pages.",
          );
      }
      lines.push(directive + ": " + path);
    });
    if (lines.length === 1) {
      if (i) {
        warnings.add(
          name +
            " was omitted because it has no valid rules. Wildcard rules still apply.",
        );
        return;
      }
      lines.push("Disallow:");
    }
    if (i && g.delay) {
      if (/^googlebot/i.test(name))
        warnings.add("Googlebot ignores Crawl-delay. It was omitted.");
      else if (
        !/^\d+(\.\d+)?$/.test(g.delay) ||
        !Number.isFinite(Number(g.delay)) ||
        Number(g.delay) <= 0
      )
        errors.push(name + ": Enter a positive crawl delay in seconds.");
      else {
        lines.push("Crawl-delay: " + g.delay);
        warnings.add("Only some crawlers support Crawl-delay.");
      }
    }
    sections.push(lines.join("\n"));
  });
  const maps = new Set<string>();
  config.sitemaps.forEach((url, i) => {
    if (!url) return;
    if (!origin(url))
      errors.push(
        "Sitemap " + (i + 1) + " needs an absolute HTTP or HTTPS URL.",
      );
    else if (maps.has(url)) warnings.add("Duplicate sitemap omitted.");
    else maps.add(url);
  });
  if (maps.size)
    sections.push([...maps].map((s) => "Sitemap: " + s).join("\n"));
  const text = sections.join("\n\n") + "\n";
  if (new TextEncoder().encode(text).length > 512000)
    warnings.add("The file exceeds 500 KiB. Some rules may be ignored.");
  return {
    text,
    errors: [...new Set(errors)],
    warnings: [...warnings],
    invalidRules,
  };
}
