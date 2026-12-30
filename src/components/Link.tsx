import { type ReactNode, useRef } from "react";
import { type AriaLinkProps, useLink } from "react-aria/useLink";

export interface LinkProps extends AriaLinkProps {
  href: string;
  children: ReactNode;
}

/** Goes to another page. To trigger an action, use `Button`. */
export function Link({ children, ...props }: LinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { linkProps } = useLink(props, ref);

  return (
    <a {...linkProps} ref={ref}>
      {children}
    </a>
  );
}
