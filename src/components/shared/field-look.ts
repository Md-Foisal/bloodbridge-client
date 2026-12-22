// one look for a value the user can see but not change (the profile before Edit, the requester on a request,
// the donor in the confirm dialog). it is still a real input, only drawn as text: no border, no fill
export const readOnlyField =
  "border-transparent bg-transparent px-0 text-base font-medium text-foreground shadow-none md:text-base disabled:bg-transparent disabled:opacity-100 disabled:[-webkit-text-fill-color:currentColor] dark:bg-transparent dark:disabled:bg-transparent focus-visible:border-transparent focus-visible:ring-0 focus-visible:underline focus-visible:underline-offset-4 [&>svg]:hidden";

// the border and the fill come back in a short, calm step when a field becomes editable
export const fieldTransition = "transition-[border-color,background-color,padding,box-shadow] duration-200 motion-reduce:transition-none";

// small uppercase label used beside or above a value
export const fieldLabel = "eyebrow text-[0.75rem] leading-normal";
