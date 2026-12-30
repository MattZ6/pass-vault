import { Stack } from "expo-router";
import { Children, isValidElement } from "react";

import { SheetHeaderLeftActionsButton } from "./components/button";

import type { SheetHeaderLeftActionsProps } from "./types";

export function SheetHeaderLeftActions({
  children,
}: SheetHeaderLeftActionsProps) {
  return (
    <Stack.Toolbar placement="left">
      {Children.map(children, (child) => {
        if (!isValidElement(child)) {
          return child;
        }

        // Matched by exact element type, not just "is a valid element" —
        // see right-actions/index.tsx for why. Anything else (a custom
        // component that isn't this file's own marker) is left untouched.
        if (child.type !== SheetHeaderLeftActionsButton) {
          return child;
        }

        return <Stack.Toolbar.View>{child}</Stack.Toolbar.View>;
      })}
    </Stack.Toolbar>
  );
}

SheetHeaderLeftActions.Button = SheetHeaderLeftActionsButton;
