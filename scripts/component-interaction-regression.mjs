import { chromium } from "playwright";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1600 } });
const runtimeErrors = [];

async function expectSelectedFiles(count, names) {
  const summary = page.getByText(new RegExp(`^${count} file\\(s\\) selected:`));
  try {
    await summary.waitFor({ timeout: 5000 });
  } catch {
    const actualSummary = await page.getByText(/\d+ file\(s\) selected:/).textContent().catch(() => null);
    const componentText = await page.locator("#component-fileupload").innerText().catch(() => "FileUpload demo not found");
    throw new Error(`Expected ${count} selected files including ${names.join(", ")}; actual callback summary: ${actualSummary ?? "not found"}; component text: ${componentText}`);
  }
  const actual = (await summary.textContent()) ?? "";
  for (const name of names) {
    if (!actual.includes(name)) {
      throw new Error(`Expected selected file ${name}; actual summary: ${actual}`);
    }
  }
}

page.on("console", (message) => {
  if (message.type() === "error") runtimeErrors.push(message.text());
});
page.on("pageerror", (error) => runtimeErrors.push(error.message));

try {
  const response = await page.goto(baseURL, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`Homepage returned HTTP ${response?.status()}`);

  await page.getByRole("heading", { name: /Build faster/i }).waitFor();

  const nestedInteractive = await page.locator(
    "button button, button a, a button, a a, button input, button select, button textarea, [role=button] button",
  ).count();
  if (nestedInteractive > 0) {
    throw new Error(`Found ${nestedInteractive} nested interactive element(s)`);
  }

  // Dropdown trigger must be one real button, not a button inside another button.
  const dropdownTrigger = page.getByRole("button", { name: /Actions/ });
  await dropdownTrigger.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menu").waitFor();
  if (await dropdownTrigger.getAttribute("aria-expanded") !== "true") {
    throw new Error("Dropdown trigger did not expose its expanded state");
  }
  await page.keyboard.press("ArrowDown");
  if (await page.evaluate(() => document.activeElement?.textContent?.trim()) !== "Duplicate") {
    throw new Error("Dropdown arrow navigation did not focus the next menu item");
  }
  await page.keyboard.press("ArrowUp");
  if (await page.evaluate(() => document.activeElement?.textContent?.trim()) !== "Edit") {
    throw new Error("Dropdown arrow navigation did not return to the first menu item");
  }
  await page.keyboard.press("Escape");
  if (await dropdownTrigger.getAttribute("aria-expanded") !== "false") {
    throw new Error("Dropdown did not close on Escape");
  }
  if (await page.evaluate(() => document.activeElement?.getAttribute("aria-haspopup")) !== "menu") {
    throw new Error("Dropdown did not restore focus to its trigger");
  }
  await page.getByRole("menu").waitFor({ state: "detached" });
  await dropdownTrigger.click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  await page.getByText("Last action: Edit selected").waitFor();

  // Popover supports keyboard activation and Escape dismissal.
  const popoverTrigger = page.getByRole("button", { name: "Open Popover" });
  await popoverTrigger.focus();
  await page.keyboard.press("Space");
  const keyboardPopover = page.getByRole("dialog").filter({ hasText: "Quick settings" });
  await keyboardPopover.waitFor();
  await page.keyboard.press("Escape");
  await keyboardPopover.waitFor({ state: "detached" });

  // Popover trigger and action.
  await popoverTrigger.click();
  const popover = page.getByRole("dialog").filter({ hasText: "Quick settings" });
  await popover.waitFor();
  await popover.getByRole("button", { name: "Done" }).click();
  await popover.waitFor({ state: "detached" });

  // Dialog opens and closes.
  await page.getByRole("button", { name: "Open Dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Confirm purchase" });
  await dialog.waitFor();
  const dialogClose = dialog.getByRole("button", { name: "Close dialog" }).nth(1);
  await dialogClose.focus();
  await page.keyboard.press("Shift+Tab");
  if (await page.evaluate(() => document.activeElement?.textContent?.trim()) !== "Continue") {
    throw new Error("Dialog focus trap did not wrap backward to the last control");
  }
  await page.keyboard.press("Tab");
  if (await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) !== "Close dialog") {
    throw new Error("Dialog focus trap did not wrap forward to the first control");
  }
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  if (await page.evaluate(() => document.activeElement?.textContent?.trim()) !== "Open Dialog") {
    throw new Error("Dialog did not restore focus to its opener");
  }
  await page.getByRole("button", { name: "Open Dialog" }).click();
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await dialog.waitFor({ state: "detached" });

  // Command menu supports keyboard navigation and selection.
  await page.getByRole("button", { name: /Open Command Menu/ }).click();
  const commandMenu = page.getByRole("dialog", { name: "Command menu" });
  await commandMenu.waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await commandMenu.waitFor({ state: "detached" });

  // Core form controls update their controlled state.
  const checkboxLabel = page.getByText("Enable notifications", { exact: true });
  await checkboxLabel.click();
  await page.getByText("State: unchecked").waitFor();
  await checkboxLabel.click();
  await page.getByText("State: checked").waitFor();
  const checkboxCheckmark = page.locator("#component-checkbox svg").first();
  if (await checkboxCheckmark.evaluate((element) => getComputedStyle(element).opacity) !== "1") {
    throw new Error("Checkbox checkmark did not become visible when checked");
  }

  const switchLabel = page.getByText("Enable premium mode", { exact: true });
  await switchLabel.click();
  await page.getByText("Premium mode: OFF").waitFor();
  await switchLabel.click();
  await page.getByText("Premium mode: ON").waitFor();

  await page.getByText("Team", { exact: true }).click();
  await page.getByText("Selected: team").waitFor();

  await page.locator("#component-select select").selectOption("next");
  await page.getByText("Selected framework: next").waitFor();

  const slider = page.getByRole("slider", { name: "Slider" });
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await page.getByText("Value: 66").waitFor();

  await page.getByPlaceholder("Write a message...").fill("hello");
  await page.getByText("Characters: 5").waitFor();

  // Toast notification announces status and can be dismissed.
  await page.locator("#component-toast").getByRole("button", { name: "Show Toast" }).click();
  const toast = page.getByRole("status").filter({ hasText: "Your action was completed." });
  await toast.waitFor();
  await toast.getByRole("button", { name: "Close notification" }).click();
  await toast.waitFor({ state: "detached" });

  // Accordion expands and collapses its selected item.
  const accordion = page.locator("#component-accordion");
  await accordion.getByRole("button", { name: "Can I use it commercially?" }).click();
  await accordion.getByText("The final product license will define commercial usage rights.").waitFor();

  // Stepper advances and returns to the previous step.
  const stepper = page.locator("#component-stepper");
  await stepper.getByRole("button", { name: "Next" }).click();
  await stepper.getByText("Step 3 of 4").waitFor();
  await stepper.getByRole("button", { name: "Previous" }).click();
  await stepper.getByText("Step 2 of 4").waitFor();

  // Sheet opens and closes from its action.
  const sheetSection = page.locator("#component-sheet");
  await sheetSection.getByRole("button", { name: "Open Sheet" }).click();
  const sheet = page.getByRole("dialog", { name: "Component settings" });
  await sheet.waitFor();
  const sheetClose = sheet.getByRole("button", { name: "Close sheet" }).nth(1);
  await sheetClose.focus();
  await page.keyboard.press("Shift+Tab");
  if (await page.evaluate(() => document.activeElement?.textContent?.trim()) !== "Save changes") {
    throw new Error("Sheet focus trap did not wrap backward to the last control");
  }
  await page.keyboard.press("Tab");
  if (await page.evaluate(() => document.activeElement?.getAttribute("aria-label")) !== "Close sheet") {
    throw new Error("Sheet focus trap did not wrap forward to the first control");
  }
  await sheet.getByRole("button", { name: "Save changes" }).click();
  await sheet.waitFor({ state: "detached" });

  // Tooltip appears on pointer hover.
  const tooltipTrigger = page.locator("#component-tooltip").getByRole("button", { name: "Hover me" });
  await tooltipTrigger.hover();
  await page.getByRole("tooltip").filter({ hasText: "This is a helpful tooltip." }).waitFor();

  // FilterBar updates and clears its selected filter.
  const filterBar = page.locator("#component-filterbar");
  await filterBar.getByRole("combobox", { name: "Filter" }).selectOption("active");
  await filterBar.getByText("Current filter: active").waitFor();
  await filterBar.getByRole("button", { name: "Clear" }).click();
  await filterBar.getByText("Current filter: all").waitFor();

  // FileUpload accepts an allowed SVG and reports the selected file.
  await page.locator('#component-fileupload input[type="file"]').first().setInputFiles({
    name: "test.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>'),
  });
  await page.getByText("1 file(s) selected: test.svg").waitFor();

  // Oversized files are rejected and the size limit is announced accessibly.
  await page.locator('#component-fileupload input[type="file"]').first().setInputFiles({
    name: "oversized.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await page.getByText("These files exceed the size limit and were not added:").waitFor();
  await page.getByText("oversized.png", { exact: true }).waitFor();
  await page.getByText("Maximum size: 5.00 MB.").waitFor();
  await page.getByText("1 file(s) selected: test.svg").waitFor();

  // maxSize=0 preserves the previous unlimited-size behavior.
  await page.locator('[data-testid="fileupload-unlimited"] input[type="file"]').setInputFiles({
    name: "large-unlimited.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await page.getByText("1 unlimited-size file(s) selected: large-unlimited.png").waitFor();
  if (await page.locator('[data-testid="fileupload-unlimited"]').getByText(/Maximum size per file/).count()) {
    throw new Error("FileUpload displayed a size limit when maxSize was zero");
  }

  // Unsupported extensions are rejected without changing the existing selection.
  await page.locator('#component-fileupload input[type="file"]').first().setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not an image"),
  });
  await page.getByText("These files were not added because their type is not accepted:").waitFor();
  await page.getByText("notes.txt", { exact: true }).waitFor();
  await page.getByText("1 file(s) selected: test.svg").waitFor();

  // Multiple valid files append, and selecting the same file twice does not duplicate it.
  const uploadInput = page.locator('#component-fileupload input[type="file"]').first();
  const jpgFile = {
    name: "photo.jpg",
    mimeType: "image/jpeg",
    lastModified: 1700000000000,
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  };
  const pngFile = {
    name: "photo.png",
    mimeType: "image/png",
    buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
  };
  const dispatchFileSelection = async (files) => {
    const payload = files.map((file) => ({
      name: file.name,
      mimeType: file.mimeType,
      lastModified: file.lastModified,
      bytes: [...file.buffer],
    }));
    await uploadInput.evaluate((input, selectedFiles) => {
      const transfer = new DataTransfer();
      for (const file of selectedFiles) {
        transfer.items.add(
          new File([new Uint8Array(file.bytes)], file.name, {
            type: file.mimeType,
            lastModified: file.lastModified,
          }),
        );
      }
      input.files = transfer.files;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, payload);
  };
  await dispatchFileSelection([jpgFile, pngFile]);
  await expectSelectedFiles(3, ["test.svg", "photo.jpg", "photo.png"]);
  await dispatchFileSelection([jpgFile]);
  await expectSelectedFiles(3, ["test.svg", "photo.jpg", "photo.png"]);

  // Removing a selected file updates both the list and the consumer callback.
  await page.getByRole("button", { name: "Remove photo.jpg" }).click();
  await expectSelectedFiles(2, ["test.svg", "photo.png"]);
  if (await page.getByRole("button", { name: "Remove photo.jpg" }).count() !== 0) {
    throw new Error("Removed file remained in the selected file list");
  }

  // Drag-and-drop adds accepted files through the same validation path.
  const dropFile = {
    name: "dropped.jpeg",
    mimeType: "image/jpeg",
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  };
  await page.getByRole("button", { name: /Choose files or drag them/ }).first().dispatchEvent("drop", {
    dataTransfer: await page.evaluateHandle((file) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File([new Uint8Array(file.bytes)], file.name, { type: file.mimeType }));
      return transfer;
    }, { name: dropFile.name, mimeType: dropFile.mimeType, bytes: [...dropFile.buffer] }),
  });
  await expectSelectedFiles(3, ["test.svg", "photo.png", "dropped.jpeg"]);

  // Tabs switch panels with arrow keys, Home, End, and wraparound.
  const overviewTab = page.getByRole("tab", { name: "Overview" });
  await overviewTab.focus();
  await page.keyboard.press("ArrowRight");
  await page.getByText("Activity content is active.").waitFor();
  await page.keyboard.press("ArrowRight");
  await page.getByText("Settings content is active.").waitFor();
  await page.keyboard.press("ArrowRight");
  await page.getByText("Overview content is active.").waitFor();
  await page.keyboard.press("End");
  await page.getByText("Settings content is active.").waitFor();
  await page.getByRole("tab", { name: "Activity" }).click();
  await page.getByText("Activity content is active.").waitFor();

  // SearchInput clear action updates the controlled field.
  const searchInput = page.getByPlaceholder("Search all 40 components...");
  await searchInput.fill("SearchInput");
  await page.locator("#component-searchinput").getByRole("button", { name: "Clear search" }).click();
  if (await searchInput.inputValue() !== "") {
    throw new Error("SearchInput clear action did not empty the field");
  }

  // Search filters the component list and can be cleared.
  const filter = page.getByPlaceholder("Filter components...");
  await filter.fill("Popover");
  await page.getByText("Popover", { exact: true }).first().waitFor();
  await filter.fill("");
  await page.getByText("DropdownMenu", { exact: true }).first().waitFor();

  // Mobile navigation remains usable and the page has no horizontal overflow.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL, { waitUntil: "networkidle" });
  await page.getByRole("heading", { name: /Build faster/i }).waitFor();
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  if (hasHorizontalOverflow) {
    throw new Error("Homepage has horizontal overflow at 390px viewport width");
  }
  const mobileNavbar = page.locator("#component-navbar");
  await mobileNavbar.getByRole("button", { name: "Open navigation menu" }).click();
  await mobileNavbar.getByText("Documentation", { exact: true }).waitFor();
  await mobileNavbar.getByRole("button", { name: "Close navigation menu" }).click();

  const hydrationErrors = runtimeErrors.filter((message) =>
    /hydration|react error #418|error #418/i.test(message),
  );
  if (hydrationErrors.length) {
    throw new Error(`Hydration/runtime mismatch detected:\\n${hydrationErrors.join("\\n")}`);
  }

  console.log(JSON.stringify({
    result: "passed",
    checks: [
      "homepage rendered",
      "no nested buttons",
      "dropdown menu supports keyboard, Escape, and selection",
      "popover supports keyboard, Escape, opens, and closes",
      "dialog opens, Escape closes, and Cancel closes",
      "command menu supports keyboard navigation and selection",
      "checkbox, switch, radio, select, slider, and textarea update",
      "toast announces and dismisses",
      "accordion, stepper, sheet, and tooltip work",
      "filter bar and file upload update",
      "mobile navbar opens and closes without horizontal overflow",
      "tabs switch",
      "component search filters and clears",
      "no React hydration error #418",
    ],
    consoleErrors: runtimeErrors,
  }, null, 2));
} catch (error) {
  console.error(error);
  console.error(JSON.stringify({ runtimeErrors }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
