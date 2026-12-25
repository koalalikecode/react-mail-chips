import { Delimiter } from "../ReactMailChips/ReactMailChips.type";
import { KeyboardEvent } from "react";

type ChipInputProps = {
  emails: string[];
  setEmails: (emails: string[]) => void;
  inputContainerClassName?: string;
  inputValue: string;
  inputRef: React.RefObject<HTMLInputElement>;
  setInputValue: (inputValue: string) => void;
  /** Width of the text, so that the input can grow with it */
  contentWidth: number;
  setContentWidth: (width: number) => void;
  label: string;
  delimiters: Delimiter[];
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  onFocusChange: (hasFocus: boolean) => void;
};

export default ChipInputProps;
