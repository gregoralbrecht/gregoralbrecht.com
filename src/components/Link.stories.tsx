import { expect, fn } from "storybook/test";
import preview from "#.storybook/preview";
import { Link } from "./Link.tsx";

const meta = preview.meta({
  component: Link,
  argTypes: { children: { control: "text" } },
  args: { children: "COPY MISSING", href: "#target" },
  parameters: { controls: { include: ["children", "href"] } },
});

export const Playground = meta.story();

Playground.test("can be followed by keyboard", async ({ args, canvas, userEvent }) => {
  const link = canvas.getByRole("link");
  await expect(link).toHaveAttribute("href", args.href);

  // Leaving the page would end the test run.
  const follow = fn((event: Event) => event.preventDefault());
  link.addEventListener("click", follow, { once: true });
  await userEvent.tab();
  await expect(link).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect(follow).toHaveBeenCalledOnce();
});
