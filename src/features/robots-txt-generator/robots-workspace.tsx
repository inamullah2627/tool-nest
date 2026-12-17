"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/design/icon";
import {
  initial,
  generate,
  group,
  agentName,
  origin,
  presets,
  type Group,
} from "@/lib/seo/robots";
import "./robots.css";

const ai = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Google-Extended", "CCBot"];
const crawlers = [
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  "YandexBot",
  "Baiduspider",
  ...ai,
];
export function RobotsWorkspace() {
  const [config, set] = useState(() => initial());
  const [status, say] = useState("");
  const preview = useRef<HTMLDivElement>(null);
  const { text, errors, warnings, invalidRules } = generate(config);
  const invalid = errors.length > 0;
  const site = origin(config.website);
  function change(update: Partial<typeof config>) {
    set({ ...config, ...update });
    say("");
  }
  function replace(next: typeof config) {
    if (
      JSON.stringify(config) !== JSON.stringify(initial(config.preset)) &&
      !window.confirm("Replace your current settings and rules?")
    )
      return;
    change(next);
  }
  function edit(i: number, update: Partial<Group>) {
    change({
      groups: config.groups.map((g, j) => (j === i ? { ...g, ...update } : g)),
    });
  }
  function add(agent: string) {
    change({ groups: [...config.groups, group(agent)] });
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      say("Copied to clipboard.");
    } catch {
      say("Clipboard unavailable. Select and copy the preview manually.");
    }
  }
  function download() {
    try {
      const url = URL.createObjectURL(
        new Blob([text], { type: "text/plain;charset=utf-8" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "robots.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say("Download requested.");
    } catch {
      say("Download failed. Copy the preview instead.");
    }
  }
  function remove(label: string, action: () => void) {
    return (
      <button className="ib" title={label} aria-label={label} onClick={action}>
        <Icon name="trash" size={17} />
      </button>
    );
  }
  return (
    <section className="tool-workspace-section og-workspace robots">
      <div className="wrap">
        <div className="wsp">
          <div className="og-layout">
            <div className="og-form-column">
              <section className="og-section">
                <h2>Website Preset</h2>
                <div className="rx-options">
                  {presets.map((p) => (
                    <button
                      key={p}
                      aria-pressed={config.preset === p}
                      onClick={() => {
                        if (p !== config.preset) {
                          if (p === "Custom Configuration")
                            change({ preset: p });
                          else
                            replace({ ...initial(p), website: config.website });
                        }
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <p>
                  {config.preset === "General Website"
                    ? "Starts with all crawlers allowed."
                    : config.preset === "Custom Configuration"
                      ? "Edit your current settings and rules."
                      : "Editable example. Check your site’s paths and sitemap before publishing."}
                </p>
                <label className="og-field">
                  <span>Website URL (optional)</span>
                  <input
                    className="og-input"
                    type="url"
                    placeholder="https://example.com"
                    value={config.website}
                    onChange={(e) => change({ website: e.target.value })}
                    aria-invalid={!!config.website && !site}
                  />
                  <small>
                    Used only to suggest a sitemap URL. Your website is never
                    scanned.
                  </small>
                </label>
              </section>
              <section className="og-section">
                <h2>Default Crawler Access</h2>
                <div className="rx-options">
                  {[false, true].map((block) => (
                    <button
                      key={String(block)}
                      aria-pressed={config.block === block}
                      onClick={() => change({ block })}
                    >
                      {block ? "Block all crawling" : "Allow crawling"}
                      <small>
                        {block ? "Adds Disallow: /" : "Recommended default"}
                      </small>
                    </button>
                  ))}
                </div>
                {config.block && (
                  <p role="alert">
                    This blocks compliant crawlers across your site unless an
                    exception applies.
                  </p>
                )}
                <p>
                  Applies to the wildcard (*) group. Protect private content
                  with authentication.
                </p>
              </section>
              <section className="og-section">
                <h2>Crawler Groups</h2>
                <p>
                  Specific crawler groups do not inherit wildcard rules. Repeat
                  any restrictions that still apply.
                </p>
                {config.groups.map((g, i) => (
                  <div className="rx-group" key={i}>
                    {i === 0 ? (
                      <strong>All crawlers (*) · User-agent: *</strong>
                    ) : (
                      <>
                        <div className="rx-row">
                          <select
                            className="og-input"
                            aria-label="User-agent"
                            value={g.agent}
                            onChange={(e) =>
                              edit(i, { agent: e.target.value, delay: "" })
                            }
                          >
                            {crawlers.map((a) => (
                              <option key={a}>{a}</option>
                            ))}
                            <option value="custom">Custom User-agent</option>
                          </select>
                          {remove("Remove group", () =>
                            change({
                              groups: config.groups.filter((_, j) => j !== i),
                            }),
                          )}
                        </div>
                        {g.agent === "custom" && (
                          <input
                            className="og-input"
                            aria-label="Custom user-agent"
                            placeholder="MyCrawler"
                            value={g.custom}
                            onChange={(e) =>
                              edit(i, { custom: e.target.value })
                            }
                          />
                        )}
                      </>
                    )}
                    {g.rules.map((r, j) =>
                      config.block && r.presetDefault ? null : (
                        <div key={j} className="rx-row">
                          <select
                            className="og-input"
                            aria-label="Directive"
                            value={r.directive}
                            onChange={(e) =>
                              edit(i, {
                                rules: g.rules.map((v, k) =>
                                  k === j
                                    ? {
                                        ...v,
                                        presetDefault: undefined,
                                        directive:
                                          e.target.value === "Allow"
                                            ? "Allow"
                                            : "Disallow",
                                      }
                                    : v,
                                ),
                              })
                            }
                          >
                            <option>Allow</option>
                            <option>Disallow</option>
                          </select>
                          <input
                            className="og-input"
                            placeholder="/admin/"
                            aria-label={"Path for " + r.directive + " rule"}
                            aria-invalid={invalidRules.has(r)}
                            aria-describedby={
                              invalidRules.has(r) ? "robots-checks" : undefined
                            }
                            value={r.path}
                            onChange={(e) =>
                              edit(i, {
                                rules: g.rules.map((v, k) =>
                                  j === k
                                    ? {
                                        directive: v.directive,
                                        path: e.target.value,
                                      }
                                    : v,
                                ),
                              })
                            }
                          />
                          {remove("Remove rule", () =>
                            edit(i, {
                              rules: g.rules.filter((_, k) => j !== k),
                            }),
                          )}
                        </div>
                      ),
                    )}
                    <button
                      className="btn"
                      onClick={() =>
                        edit(i, {
                          rules: [
                            ...g.rules,
                            { directive: "Disallow", path: "" },
                          ],
                        })
                      }
                    >
                      + Add Rule
                    </button>
                  </div>
                ))}
                <button
                  className="btn"
                  onClick={() =>
                    add(
                      crawlers.find(
                        (a) => !config.groups.some((g) => agentName(g) === a),
                      ) ?? "custom",
                    )
                  }
                >
                  + Add Crawler Group
                </button>
                <details>
                  <summary>AI-related crawlers (optional)</summary>
                  <p>
                    Tokens can cover search, training or other uses. Check each
                    provider’s documentation. Only compliant crawlers follow
                    these rules.
                  </p>
                  {ai.map((a) => (
                    <button
                      className="btn"
                      key={a}
                      disabled={config.groups.some((g) => agentName(g) === a)}
                      onClick={() => add(a)}
                    >
                      + {a}
                    </button>
                  ))}
                </details>
              </section>
              <section className="og-section">
                <h2>Sitemaps</h2>
                {config.sitemaps.map((url, i) => (
                  <div className="rx-row" key={i}>
                    <input
                      className="og-input"
                      type="url"
                      placeholder="https://example.com/sitemap.xml"
                      aria-label={"Sitemap URL " + (i + 1)}
                      value={url}
                      aria-invalid={!!url && !origin(url)}
                      onChange={(e) =>
                        change({
                          sitemaps: config.sitemaps.map((v, j) =>
                            i === j ? e.target.value : v,
                          ),
                        })
                      }
                    />
                    {remove("Remove sitemap", () =>
                      change({
                        sitemaps: config.sitemaps.filter((_, j) => i !== j),
                      }),
                    )}
                  </div>
                ))}
                <button
                  className="btn"
                  onClick={() => change({ sitemaps: [...config.sitemaps, ""] })}
                >
                  + Add Sitemap
                </button>
                {site && (
                  <button
                    className="btn"
                    onClick={() => {
                      const maps = [...config.sitemaps];
                      if (maps.includes(site + "/sitemap.xml")) return;
                      maps[maps.includes("") ? maps.indexOf("") : maps.length] =
                        site + "/sitemap.xml";
                      change({ sitemaps: maps });
                    }}
                  >
                    Use suggested sitemap
                  </button>
                )}
                <p>Sitemaps are optional. Only the URL format is checked.</p>
              </section>
              <div className="og-section">
                <details>
                  <summary>Advanced Settings</summary>
                  <label className="og-field">
                    <span>Comment at the top of the file</span>
                    <textarea
                      className="og-input"
                      value={config.comment}
                      onChange={(e) => change({ comment: e.target.value })}
                    />
                  </label>
                  <p>
                    Add a specific group for optional Crawl-delay. Googlebot
                    does not support this directive.
                  </p>
                  {config.groups.map(
                    (g, i) =>
                      i > 0 && (
                        <label className="og-field" key={i}>
                          {agentName(g) || "Custom"} Crawl-delay (seconds)
                          <input
                            className="og-input"
                            inputMode="decimal"
                            disabled={/^googlebot/i.test(agentName(g))}
                            value={g.delay}
                            onChange={(e) => edit(i, { delay: e.target.value })}
                          />
                        </label>
                      ),
                  )}
                </details>
              </div>
              <div className="wtb">
                <button
                  className="btn pr"
                  onClick={() => {
                    say(
                      invalid
                        ? "Correct the errors before exporting."
                        : "Generated robots.txt.",
                    );
                    preview.current?.focus();
                  }}
                >
                  Generate robots.txt
                </button>
                <button
                  className="btn"
                  onClick={() =>
                    replace({
                      ...initial("WordPress"),
                      website: "https://example.com",
                      sitemaps: ["https://example.com/sitemap.xml"],
                    })
                  }
                >
                  Load Example
                </button>
                <button className="btn" onClick={() => replace(initial())}>
                  Reset
                </button>
              </div>
            </div>
            <div className="og-preview-column" ref={preview} tabIndex={-1}>
              <section className="og-section">
                <div className="rx-title">
                  <h2>Generated robots.txt</h2>
                  <span className="tag2">{invalid ? "Draft" : "Live"}</span>
                  <button
                    className="ib"
                    aria-label="Copy"
                    title="Copy"
                    disabled={invalid}
                    onClick={copy}
                  >
                    <Icon name="copy" size={17} />
                  </button>
                  <button
                    className="ib"
                    title="Download robots.txt"
                    aria-label="Download robots.txt"
                    disabled={invalid}
                    onClick={download}
                  >
                    <Icon name="download" size={17} />
                  </button>
                </div>
                <pre tabIndex={0} aria-label="Generated robots.txt">
                  {text
                    .trimEnd()
                    .split("\n")
                    .map((line, i) => (
                      <span key={i}>
                        {line.replace(/^([\w-]+:).*/, "$1") !== line ? (
                          <>
                            <b>{line.slice(0, line.indexOf(":") + 1)}</b>
                            {line.slice(line.indexOf(":") + 1)}
                          </>
                        ) : (
                          line
                        )}
                        {"\n"}
                      </span>
                    ))}
                </pre>
                <p role="status">
                  {status ||
                    text.trimEnd().split("\n").length +
                      " lines · " +
                      new TextEncoder().encode(text).length +
                      " bytes"}
                </p>
              </section>
              <section className="og-section">
                <h2>Syntax and Configuration Check</h2>
                <div id="robots-checks" aria-live="polite">
                  {errors.map((e) => (
                    <p className="rx-error" key={e}>
                      {e}
                    </p>
                  ))}
                  {warnings.map((w) => (
                    <p className="rx-note" key={w}>
                      {w}
                    </p>
                  ))}
                  {!invalid && !warnings.length && (
                    <p className="rx-note">✓ No syntax issues detected.</p>
                  )}
                </div>
                <p>
                  Basic syntax checks only. URLs and live crawler behavior are
                  unverified.
                </p>
              </section>
              <section className="og-section">
                <h2>How to Install Your Robots.txt File</h2>
                <ol>
                  <li>
                    Generate and download <b>robots.txt</b>.
                  </li>
                  <li>
                    Upload it to your site root or use your platform’s crawler
                    settings.
                  </li>
                  <li>
                    Check{" "}
                    <code>{site || "https://example.com"}/robots.txt</code> in
                    your browser.
                  </li>
                </ol>
                <p>
                  WordPress plugins can serve a virtual file. Blogger has a
                  custom robots.txt setting.
                </p>
                <p>
                  <Link href="/blog/how-to-create-robots-txt-file">
                    How to Create a Robots.txt File
                  </Link>
                </p>
              </section>
            </div>
          </div>
        </div>
        <p>
          Generation runs locally in your browser. Your URLs and rules stay on
          this device.
        </p>
      </div>
    </section>
  );
}
