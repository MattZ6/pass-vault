import { Stack } from "expo-router";
import { Children, isValidElement } from "react";

import { SheetHeaderRightActionsButton } from "./components/button";
import { SheetHeaderRightActionsTextButton } from "./components/text-button";

import type { SheetHeaderRightActionsProps } from "./types";

export function SheetHeaderRightActions({
  children,
}: SheetHeaderRightActionsProps) {
  return (
    <Stack.Toolbar placement="right">
      {Children.map(children, (child) => {
        if (!isValidElement(child)) {
          return child;
        }

        // Matched by exact element type, not just "is a valid element":
        // Stack.Toolbar only accepts its own marker components as direct
        // children, so this file's own markers (below) need to be wrapped
        // in Stack.Toolbar.View to render. Anything else is left untouched.
        if (
          child.type === SheetHeaderRightActionsButton ||
          child.type === SheetHeaderRightActionsTextButton
        ) {
          return <Stack.Toolbar.View>{child}</Stack.Toolbar.View>;
        }

        return child;
      })}
    </Stack.Toolbar>
  );
}

SheetHeaderRightActions.Button = SheetHeaderRightActionsButton;
SheetHeaderRightActions.TextButton = SheetHeaderRightActionsTextButton;
