import { test, expect } from "@playwright/test";

import { CV_PDF_FILENAME, CV_PROFILE } from "../../src/content/cv";

/**
 * The contact section is three links: email, LinkedIn and the CV file.
 *
 * It used to be a form that posted to a hosted database, and this file tested
 * what happened when that insert failed. The database went offline and stayed
 * offline, so the failure path was the only path. The form is gone; what is
 * worth checking now is that each link leads somewhere that answers.
 */

test("the contact section offers email, LinkedIn and a CV that downloads", async ({
  page,
  request,
}) => {
  await page.goto("/");

  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();

  const email = contact.getByRole("link", { name: /email me/i });
  await expect(email).toBeVisible();
  await expect(email).toHaveAttribute("href", `mailto:${CV_PROFILE.email}`);
  // The address is on the page as text too, for a reader with no mail client.
  await expect(contact).toContainText(CV_PROFILE.email);

  await expect(contact.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
    "href",
    /^https:\/\/www\.linkedin\.com\/in\//,
  );

  // Assert the file is really served, not just that the anchor exists: a dead
  // href would still pass a visibility check.
  const cv = contact.getByRole("link", { name: /download cv \(pdf\)/i });
  await expect(cv).toHaveAttribute("href", `/${CV_PDF_FILENAME}`);
  const response = await request.get(`/${CV_PDF_FILENAME}`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

test("the contact section has no form to fail", async ({ page }) => {
  await page.goto("/");

  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();

  await expect(contact.locator("form")).toHaveCount(0);
  await expect(contact.getByRole("textbox")).toHaveCount(0);
  await expect(contact.getByRole("button")).toHaveCount(0);
});
