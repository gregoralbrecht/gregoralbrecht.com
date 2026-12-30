import { useRef } from "react";
import { type AriaButtonProps, useButton } from "react-aria/useButton";
import styles from "./Button.module.css";

export type ButtonProps = AriaButtonProps;

/** Triggers an action. To go to another page, use `Link`. */
export function Button(props: ButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { buttonProps } = useButton(props, ref);

  return (
    <button {...buttonProps} className={styles["button"]} ref={ref}>
      {props.children}
    </button>
  );
}
