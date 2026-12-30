import { expect, screen, waitFor } from "storybook/test";
import preview from "#.storybook/preview";
import { Dialog } from "./Dialog.tsx";

const meta = preview.meta({
  component: Dialog,
  argTypes: { children: { control: "text" } },
  args: {
    trigger: "COPY MISSING: trigger",
    title: "COPY MISSING: title",
    children: "COPY MISSING: children",
    closeLabel: "COPY MISSING: closeLabel",
  },
});

export const Playground = meta.story();

Playground.test("hides the page until a click outside", async ({ args, canvas, userEvent }) => {
  const trigger = canvas.getByRole("button");
  await userEvent.click(trigger);
  const dialog = screen.getByRole("dialog", { name: args.title });
  await expect(dialog).toBeVisible();
  await expect(trigger.closest("[inert]")).not.toBeNull();

  await userEvent.click(document.elementFromPoint(1, 1)!);
  await expect(dialog).not.toBeInTheDocument();
  await expect(trigger.closest("[inert]")).toBeNull();
});

Playground.test(
  "fits the screen with long content",
  { args: { children: `COPY MISSING${"-".repeat(500)} ${"COPY MISSING ".repeat(2000)}` } },
  async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
    const { top, right, bottom, left } = screen.getByRole("dialog").getBoundingClientRect();
    await expect(Math.min(top, left)).toBeGreaterThanOrEqual(0);
    await expect(right).toBeLessThanOrEqual(window.innerWidth);
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight);
  },
);

Playground.test("keeps focus inside until it closes", async ({ args, canvas, userEvent }) => {
  const trigger = canvas.getByRole("button");
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  const dialog = screen.getByRole("dialog");
  await waitFor(() => expect(dialog).toHaveFocus());

  const close = screen.getByRole("button", { name: args.closeLabel });
  await userEvent.tab();
  await expect(close).toHaveFocus();
  await userEvent.tab();
  await expect(close).toHaveFocus();

  await userEvent.keyboard("{Escape}");
  await expect(dialog).not.toBeInTheDocument();
  await waitFor(() => expect(trigger).toHaveFocus());
});
