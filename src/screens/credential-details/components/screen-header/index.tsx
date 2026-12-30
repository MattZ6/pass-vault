import { SheetHeader } from "@/components/ui/sheet-header";

type Props = {
  title: string;
};

export function ScreenHeader({ title }: Props) {
  return (
    <SheetHeader.Root>
      <SheetHeader.BackButton />
      <SheetHeader.Title>{title}</SheetHeader.Title>
    </SheetHeader.Root>
  );
}
