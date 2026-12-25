import { expect, test } from "@playwright/test";

const STORAGE_KEY = "color-scheme";

// Records whether <html> already had the dark-mode class at the moment <body>
// was inserted, i.e. before the first paint of the page content.
function recordClassAtBodyStart() {
  const observer = new MutationObserver(() => {
    if (!document.body) return;
    window.__darkAtBodyStart =
      document.documentElement.classList.contains("dark-mode");
    observer.disconnect();
  });
  observer.observe(document, { childList: true, subtree: true });
}

// WCAG 2.x contrast ratio between the text color of `selector` and the page
// background (html.dark-mode paints the background on <html>).
function contrastOf(selector) {
  function parse(color) {
    const [r, g, b] = color.match(/[\d.]+/g).map(Number);
    return [r, g, b];
  }
  function luminance([r, g, b]) {
    const [lr, lg, lb] = [r, g, b].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
  }
  const el = document.querySelector(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  const fg = luminance(parse(getComputedStyle(el).color));
  const bg = luminance(
    parse(getComputedStyle(document.documentElement).backgroundColor),
  );
  const [hi, lo] = fg > bg ? [fg, bg] : [bg, fg];
  return (hi + 0.05) / (lo + 0.05);
}

async function openDemo(page) {
  await page.goto("/demo/");
  await expect(page.locator(".markdown-section h2").first()).toBeVisible();
  return page.locator(".dark-mode-toggle");
}

test.describe("light system preference", () => {
  test.use({ colorScheme: "light" });

  test("D switches the theme, except while typing or with a modifier", async ({
    page,
  }) => {
    await openDemo(page);
    const html = page.locator("html");

    await page.keyboard.press("d");
    await expect(html).toHaveClass(/dark-mode/);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
    ).toBe("dark");
    await page.keyboard.press("Shift+D");
    await expect(html).not.toHaveClass(/dark-mode/);

    await page.keyboard.press("Alt+d");
    await expect(html).not.toHaveClass(/dark-mode/);

    await page.evaluate(() => {
      const input = document.createElement("input");
      document.body.append(input);
      input.focus();
    });
    await page.keyboard.press("d");
    await expect(page.locator("input").last()).toHaveValue("d");
    await expect(html).not.toHaveClass(/dark-mode/);
  });

  test("shortcut: false turns the key off", async ({ page }) => {
    await page.addInitScript(() => {
      let config;
      Object.defineProperty(window, "$docsify", {
        get: () => config,
        set: (value) => {
          config = { ...value, darkMode: { shortcut: false } };
        },
      });
    });
    const toggle = await openDemo(page);

    await expect(toggle).toHaveAttribute("title", "Enable dark mode");
    await page.keyboard.press("d");
    await expect(page.locator("html")).not.toHaveClass(/dark-mode/);
  });

  test("toggles, stores the choice and restores it after reload", async ({
    page,
  }) => {
    const toggle = await openDemo(page);
    const html = page.locator("html");

    await expect(html).not.toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toHaveAttribute("aria-label", "Dark mode");
    await expect(toggle).toHaveAttribute("title", "Enable dark mode (D)");

    await toggle.click();

    await expect(html).toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveAttribute("aria-label", "Dark mode");
    await expect(toggle).toHaveAttribute("title", "Disable dark mode (D)");
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
    ).toBe("dark");

    await page.addInitScript(recordClassAtBodyStart);
    await page.reload();
    await openDemo(page);

    await expect(html).toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => window.__darkAtBodyStart)).toBe(true);

    await toggle.click();
    await expect(html).not.toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(
      await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY),
    ).toBe("light");
  });
});

test("the toggle stays a bare icon despite the theme's button styles", async ({
  page,
}) => {
  const toggle = await openDemo(page);

  await expect(toggle).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(toggle.locator("svg")).toHaveCSS("width", "24px");
});

test.describe("dark system preference", () => {
  test.use({ colorScheme: "dark" });

  test("applies dark mode before the first paint", async ({ page }) => {
    await page.addInitScript(recordClassAtBodyStart);
    const toggle = await openDemo(page);

    expect(await page.evaluate(() => window.__darkAtBodyStart)).toBe(true);
    await expect(page.locator("html")).toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  test("headings and sidebar text are readable", async ({ page }) => {
    await openDemo(page);
    await expect(page.locator("html")).toHaveClass(/dark-mode/);

    const heading = await page.evaluate(
      contrastOf,
      ".markdown-section h2 .anchor span",
    );
    const sidebar = await page.evaluate(contrastOf, ".sidebar");

    expect(heading).toBeGreaterThanOrEqual(4.5);
    expect(sidebar).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe("without boot.js", () => {
  test.use({ colorScheme: "dark" });

  test("the plugin alone still applies and toggles the theme", async ({
    page,
  }) => {
    await page.route("**/boot.js", (route) => route.abort());
    const toggle = await openDemo(page);
    const html = page.locator("html");

    await expect(html).toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    await toggle.click();
    await expect(html).not.toHaveClass(/dark-mode/);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  });
});
