import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import { mergeProps } from "react-aria/mergeProps";
import { Overlay } from "react-aria/Overlay";
import { useDialog } from "react-aria/useDialog";
import { useOverlay } from "react-aria/useOverlay";
import { useOverlayTrigger } from "react-aria/useOverlayTrigger";
import { useOverlayTriggerState } from "react-stately/useOverlayTriggerState";
import { Button } from "./Button.tsx";
import styles from "./Dialog.module.css";

export interface DialogProps {
  /** Text of the button that opens the dialog. */
  trigger: string;
  title: string;
  /** Text of the button that closes the dialog. */
  closeLabel: string;
  children: ReactNode;
}

/** A modal dialog and the button that opens it. */
export function Dialog({ trigger, ...props }: DialogProps) {
  const state = useOverlayTriggerState({});
  const { triggerProps, overlayProps } = useOverlayTrigger({ type: "dialog" }, state);

  return (
    <>
      <Button {...triggerProps}>{trigger}</Button>
      {state.isOpen && (
        <Overlay>
          <Modal {...props} id={overlayProps.id} onClose={state.close} />
        </Overlay>
      )}
    </>
  );
}

interface ModalProps extends Omit<DialogProps, "trigger"> {
  id: string | undefined;
  onClose: () => void;
}

/** Makes the page behind the dialog unreachable, also for screen readers. */
function useInertPage(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = [...document.body.children].filter(
      (element) => !element.contains(ref.current) && !element.hasAttribute("inert"),
    );
    for (const element of page) element.setAttribute("inert", "");
    return () => {
      for (const element of page) element.removeAttribute("inert");
    };
  }, [ref]);
}

/**
 * React Aria's `useModalOverlay` would also make the page inert, but it locks page scrolling too.
 */
function Modal({ title, closeLabel, children, id, onClose }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { overlayProps, underlayProps } = useOverlay(
    { isOpen: true, isDismissable: true, onClose },
    ref,
  );
  const { dialogProps, titleProps } = useDialog({}, ref);
  useInertPage(ref);

  return (
    <div {...underlayProps} className={styles["backdrop"]}>
      <div
        {...mergeProps(overlayProps, dialogProps)}
        className={styles["dialog"]}
        id={id}
        ref={ref}
      >
        <h2 {...titleProps}>{title}</h2>
        {children}
        <Button onPress={onClose}>{closeLabel}</Button>
      </div>
    </div>
  );
}
