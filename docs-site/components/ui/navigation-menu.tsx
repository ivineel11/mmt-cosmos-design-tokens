"use client";

// Adapted from shadcn/ui New York Navigation Menu. See shadcn-LICENSE.md.
import type { ComponentProps } from "react";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";

export function NavigationMenu({
  children,
  ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Root>) {
  return (
    <NavigationMenuPrimitive.Root data-slot="navigation-menu" {...props}>
      <NavigationMenuPrimitive.List asChild data-slot="navigation-menu-list">
        <div>{children}</div>
      </NavigationMenuPrimitive.List>
    </NavigationMenuPrimitive.Root>
  );
}

export function NavigationMenuLink(
  props: ComponentProps<typeof NavigationMenuPrimitive.Link>,
) {
  return (
    <NavigationMenuPrimitive.Link data-slot="navigation-menu-link" {...props} />
  );
}
