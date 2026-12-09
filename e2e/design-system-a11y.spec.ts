import { expect, test } from "@playwright/test";

import { completeSubmitResponse, mockProgression, progressionFixture } from "./progressionFixtures";

/**
 * Rendered-DOM accessibility guard for the design system.
 *
 * `design-system/scripts/verify-contrast.mjs` proves the *token pairs* are
 * compliant. That is necessary but not sufficient: it cannot see CSS specificity.
 * This suite caught a real bug that token-level checking could not - the generic
 * `.card h3` rule (specificity 0,1,1) outranked `.project-card__title` (0,1,0),
 * so project card titles rendered in `content-primary` on an always-dark card.
 * Once the inverse surface was pinned to the palette that landed at exactly
 * 1.00:1: invisible text that every token-level check happily passed.
 *
 * So this walks what the browser actually painted, in both themes, on every
 * route.
 */

const ROUTES = [
  "#/home",
  "#/projects",
  "#/challenges",
  "#/challenge?id=fix-path-traversal-01",
  "#/submission",
  "#/progress",
  "#/dashboard",
  "#/leaderboard",
  "#/workshop",
  "#/health",
] as const;

const THEMES = ["light", "dark"] as const;

/**
 * Colour transitions must be off before measuring.
 *
 * Switching theme animates `color` over 120ms, and `getComputedStyle` returns
 * the *animated* value while a transition is in flight. Auditing straight after
 * a theme flip therefore samples half-interpolated colours and reports failures
 * that do not exist - a ghost button read as 1.95:1 mid-transition when its
 * settled value is 5.9:1. Disabling transitions makes the measurement
 * deterministic instead of a race against the easing curve.
 */
const DISABLE_TRANSITIONS = `
  *, *::before, *::after {
    transition: none !important;
    animation: none !important;
  }
`;

type Failure = {
  route: string;
  theme: string;
  selector: string;
  text: string;
  ratio: number;
  required: number;
};

/**
 * Runs in the page. Deliberately self-contained - Playwright serialises the
 * function body, so it cannot close over anything from the test file.
 */
function auditContrast(): Omit<Failure, "route" | "theme">[] {
  const luminance = (r: number, g: number, b: number) => {
    const f = (c: number) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  /**
   * Handles both `rgb()/rgba()` and `color(srgb ...)`. The second form matters:
   * `color-mix()` computes to `color(srgb ...)` with 0..1 floats, and an
   * rgb-only parser silently treats those elements as unstyled, which produced
   * a batch of false failures the first time this ran.
   */
  const parse = (input: string | null) => {
    if (!input) return null;
    const rgb = input.match(/rgba?\(([^)]+)\)/);
    if (rgb) {
      const p = rgb[1].split(/[,\s/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    }
    const srgb = input.match(/color\(srgb\s+([^)]+)\)/);
    if (srgb) {
      const p = srgb[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 };
    }
    return null;
  };

  type Rgb = { r: number; g: number; b: number; a: number };
  const ratio = (fg: Rgb, bg: Rgb) => {
    const a = luminance(fg.r, fg.g, fg.b);
    const b = luminance(bg.r, bg.g, bg.b);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };

  // Every stop of a gradient, so a gradient cannot hide a failing region behind
  // a passing average.
  const gradientStops = (bgImage: string) =>
    !bgImage || bgImage === "none"
      ? []
      : ([...bgImage.matchAll(/(?:rgba?|color)\([^)]+\)/g)]
          .map((m) => parse(m[0]))
          .filter(Boolean) as Rgb[]);

  const backdrops = (el: Element): Rgb[] => {
    let node: Element | null = el;
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      const stops = gradientStops(cs.backgroundImage);
      if (stops.length) return stops;
      const solid = parse(cs.backgroundColor);
      if (solid && solid.a > 0.95) return [solid];
      node = node.parentElement;
    }
    const body = getComputedStyle(document.body);
    const stops = gradientStops(body.backgroundImage);
    return stops.length
      ? stops
      : [parse(body.backgroundColor) ?? { r: 255, g: 255, b: 255, a: 1 }];
  };

  const out: Omit<Failure, "route" | "theme">[] = [];
  document.querySelectorAll("body *").forEach((el) => {
    // Style-guide swatch captions sit on the raw colour they document.
    if (el.closest(".sg-step")) return;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;

    // Only elements owning their own text - otherwise a wrapper is judged by a
    // child's colour.
    const text = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
      .map((n) => n.textContent!.trim())
      .join(" ");
    if (!text) return;

    const fg = parse(cs.color);
    if (!fg) return;

    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight, 10) >= 700;
    // WCAG 1.4.3: large text is >=24px, or >=18.66px when bold.
    const required = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;

    const worst = Math.min(...backdrops(el).map((bg) => ratio(fg, bg)));
    if (worst < required) {
      out.push({
        selector:
          el.tagName.toLowerCase() +
          (typeof el.className === "string" && el.className.trim()
            ? `.${el.className.trim().split(/\s+/).join(".")}`
            : ""),
        text: text.slice(0, 60),
        ratio: Number(worst.toFixed(2)),
        required,
      });
    }
  });
  return out;
}

test.describe("design system - rendered contrast", () => {
  for (const theme of THEMES) {
    test(`every route meets WCAG 2.2 AA in the ${theme} theme`, async ({ page }) => {
      const failures: Failure[] = [];

      // The progress page and the home operator card read /api/progression;
      // a contract-shaped mock keeps the audit on the populated layout.
      await mockProgression(page, progressionFixture({ xp: 204, unlocked: ["first-blood", "clean-run"] }));
      await page.goto("/");
      await page.addStyleTag({ content: DISABLE_TRANSITIONS });
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
      }, theme);

      for (const route of ROUTES) {
        await page.evaluate((r) => {
          window.location.hash = r;
        }, route);
        // The router renders asynchronously; wait for the view to settle rather
        // than racing it.
        await page.waitForTimeout(400);
        await expect(page.locator("#app")).toBeVisible();

        const found = await page.evaluate(auditContrast);
        failures.push(...found.map((f) => ({ ...f, route, theme })));
      }

      expect(
        failures,
        failures.length
          ? `Contrast failures in ${theme} theme:\n` +
              failures
                .map(
                  (f) =>
                    `  ${f.route}  ${f.selector}  ${f.ratio}:1 (needs ${f.required}:1)  "${f.text}"`,
                )
                .join("\n")
          : undefined,
      ).toEqual([]);
    });
  }

  /**
   * The style guide renders every component variant and state on one page using
   * the product's real stylesheet, so it is the densest contrast surface in the
   * repo - and the first place a token regression shows up.
   */
  for (const theme of THEMES) {
    test(`style guide meets WCAG 2.2 AA in the ${theme} theme`, async ({ page }) => {
      await page.goto("/styleguide.html");
      await page.addStyleTag({ content: DISABLE_TRANSITIONS });
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
      }, theme);
      await expect(page.locator(".sg-ramp").first()).toBeVisible();

      // Guard against a vacuous pass: if the generator ever emits an empty page,
      // "no contrast failures" would be technically true and completely useless.
      const textNodes = await page.evaluate(
        () =>
          Array.from(document.querySelectorAll("body *")).filter((el) =>
            Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()),
          ).length,
      );
      expect(textNodes, "style guide rendered no text - generator likely broken").toBeGreaterThan(200);

      const found = await page.evaluate(auditContrast);
      // Ramp swatch captions sit on the raw colour they document, which is the
      // point of a swatch - they are samples, not UI text.
      const relevant = found.filter((f) => !f.selector.includes("sg-step"));

      expect(
        relevant,
        relevant.length
          ? `Style guide contrast failures (${theme}):\n` +
              relevant
                .map((f) => `  ${f.selector}  ${f.ratio}:1 (needs ${f.required}:1)  "${f.text}"`)
                .join("\n")
          : undefined,
      ).toEqual([]);
    });
  }

  /**
   * The mission-complete screen only exists after a submission, so it is not
   * reachable by hash alone. The submit response is mocked in the contract
   * shape and the audit runs on what that renders.
   */
  for (const theme of THEMES) {
    test(`mission complete meets WCAG 2.2 AA in the ${theme} theme`, async ({ page }) => {
      await page.route("**/api/challenges/*/submit", (route) =>
        route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(completeSubmitResponse()) }),
      );
      await page.goto("/#/submission?id=fix-path-traversal-01");
      await page.addStyleTag({ content: DISABLE_TRANSITIONS });
      await page.evaluate((t) => {
        document.documentElement.setAttribute("data-theme", t);
      }, theme);
      await page.getByLabel("Bundle path", { exact: true }).fill("submissions/e2e.json");
      await page.getByRole("button", { name: /Submit evidence/ }).click();
      await expect(page.getByRole("heading", { name: "Mission complete" })).toBeVisible();

      const found = await page.evaluate(auditContrast);
      expect(
        found,
        found.length
          ? `Mission complete contrast failures (${theme}):\n` +
              found.map((f) => `  ${f.selector}  ${f.ratio}:1 (needs ${f.required}:1)  "${f.text}"`).join("\n")
          : undefined,
      ).toEqual([]);
    });
  }

  test("focus indicator survives on every interactive control", async ({ page }) => {
    await page.goto("/#/challenges");
    await page.waitForTimeout(400);

    // A box-shadow ring is invisible in forced-colors mode, so the token must
    // resolve to something non-empty and the control must not suppress it.
    const report = await page.evaluate(() => {
      const shadow = getComputedStyle(document.documentElement)
        .getPropertyValue("--focus-ring-shadow")
        .trim();
      const controls = Array.from(document.querySelectorAll("button, a[href], input, select, textarea"));
      const withoutIndicator: string[] = [];
      controls.forEach((el) => {
        // A control that is not rendered (inside a closed menu, a collapsed
        // list or a display:none breakpoint variant) cannot take focus, so it
        // cannot show a ring either; it is checked where it is rendered.
        if (el.getClientRects().length === 0) return;
        (el as HTMLElement).focus();
        const cs = getComputedStyle(el);
        const hasRing = cs.boxShadow !== "none" && cs.boxShadow !== "";
        const hasOutline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
        if (!hasRing && !hasOutline) withoutIndicator.push(el.tagName.toLowerCase());
      });
      return { shadow, controlCount: controls.length, withoutIndicator };
    });

    expect(report.shadow, "--focus-ring-shadow must be defined").not.toBe("");
    expect(report.shadow.split(",").length, "focus ring must keep all 3 layers").toBe(3);
    expect(report.controlCount).toBeGreaterThan(0);
    expect(
      report.withoutIndicator,
      `controls with no visible focus indicator: ${report.withoutIndicator.join(", ")}`,
    ).toEqual([]);
  });

  test("interactive targets meet the WCAG 2.5.8 minimum", async ({ page }) => {
    await page.goto("/#/challenges");
    await page.waitForTimeout(400);

    const undersized = await page.evaluate(() => {
      const MIN = 24; // SC 2.5.8 Target Size (Minimum), Level AA
      const out: { tag: string; w: number; h: number; text: string }[] = [];
      document.querySelectorAll("button, a[href], input, select").forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        // Inline links are exempt from 2.5.8.
        if (el.tagName === "A" && cs.display.includes("inline") && !cs.display.includes("flex")) return;
        if (r.width < MIN || r.height < MIN) {
          out.push({
            tag: el.tagName.toLowerCase(),
            w: Math.round(r.width),
            h: Math.round(r.height),
            text: (el.textContent ?? "").trim().slice(0, 30),
          });
        }
      });
      return out;
    });

    expect(
      undersized,
      `targets below 24x24: ${undersized.map((u) => `${u.tag} ${u.w}x${u.h} "${u.text}"`).join(", ")}`,
    ).toEqual([]);
  });
});
