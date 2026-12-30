import { expect, fn } from "storybook/test";
import preview from "#.storybook/preview";
import { Button } from "./Button.tsx";

const meta = preview.meta({
  component: Button,
  argTypes: { children: { control: "text" } },
  args: { children: "COPY MISSING", isDisabled: false, onPress: fn() },
  parameters: { controls: { include: ["children", "isDisabled", "onPress"] } },
});

export const Playground = meta.story();

Playground.test("can be pressed by mouse and keyboard", async ({ args, canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole("button"));
  await userEvent.keyboard("{Enter}");
  await userEvent.keyboard(" ");
  await expect(args.onPress).toHaveBeenCalledTimes(3);
});

Playground.test(
  "ignores presses while disabled",
  { args: { isDisabled: true } },
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button"));
    await expect(args.onPress).not.toHaveBeenCalled();
  },
);
