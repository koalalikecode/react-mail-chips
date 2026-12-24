import { ChangeEvent, ClipboardEvent, KeyboardEvent, useEffect, useRef } from "react";
import "./ChipInput.styles.css";
import ChipInputProps from "./ChipInput.type";
import { extractEmails, uniqueEmails, validateEmail } from "../../utils";

/**
 * Component for handling email input with chip functionality
 * Supports keyboard navigation, paste handling, and email validation
 */
const ChipInput = ({
  emails,
  setEmails,
  inputContainerClassName,
  inputValue,
  inputRef,
  setInputValue,
  contentWidth,
  setContentWidth,
  label,
  delimiters,
  onKeyDown,
  onFocusChange,
}: ChipInputProps) => {
  const contentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (contentRef.current) setContentWidth(contentRef.current.clientWidth);
  }, [inputValue, setContentWidth]);

  /** Add the emails in `text` that are new. Returns false when it holds no email at all. */
  const addEmails = (text: string, getInputValue: (rest: string) => string) => {
    const { found, rest } = extractEmails(text);
    if (found.length === 0) return false;

    const added = uniqueEmails(found, emails);
    if (added.length > 0) setEmails([...emails, ...added]);
    setInputValue(getInputValue(rest));
    return true;
  };

  // Delimiters that are characters are read from the text and not from key events: on-screen keyboards
  // do not report the key, and when typing fast the events of two keys overlap.
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const end = delimiters
      .filter((delimiter) => delimiter.length === 1)
      .reduce((last, delimiter) => Math.max(last, value.lastIndexOf(delimiter) + 1), 0);

    // The text after the last delimiter is still being typed.
    const unfinished = value.slice(end);
    const wasAdded = addEmails(value.slice(0, end), (rest) =>
      [rest, unfinished].filter(Boolean).join(" ")
    );
    if (!wasAdded) setInputValue(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // The key belongs to an input method. Safari only tells by the key code 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    onKeyDown(event);
    if (event.defaultPrevented) return;

    if (event.key === "Backspace") {
      // Holding the key to clear the text must not go on with the chips.
      if (!inputValue && emails.length > 0 && !event.repeat) setEmails(emails.slice(0, -1));
      return;
    }

    if (event.key.length === 1 || !(delimiters as string[]).includes(event.key)) return;
    const wasAdded = addEmails(inputValue, (rest) => rest);
    // Enter would submit the form around the component before the text is added or corrected.
    if (wasAdded || (event.key === "Enter" && inputValue.trim())) event.preventDefault();
  };

  const handleBlur = () => {
    addEmails(inputValue, (rest) => rest);
    onFocusChange(false);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const { selectionStart, selectionEnd } = event.currentTarget;
    const before = inputValue.slice(0, selectionStart ?? inputValue.length);
    const after = inputValue.slice(selectionEnd ?? inputValue.length);
    const pasted = event.clipboardData.getData("text");

    // The pasted text may complete the typed text. Otherwise the typed text stays in the input, together
    // with everything pasted that is not an email, so that a mistyped address does not get lost.
    const combined = before + pasted.trim() + after;
    const wasAdded = validateEmail(combined.trim())
      ? addEmails(combined, (rest) => rest)
      : addEmails(pasted, (rest) => [before + after, rest].filter(Boolean).join(" "));

    // Text without emails is inserted by the browser, at the caret.
    if (wasAdded) event.preventDefault();
  };

  return (
    <div
      className={`chip-input-container ${inputContainerClassName}`}
      style={{
        flexBasis: contentWidth ? contentWidth + 2 : 0,
      }}
    >
      <input
        ref={inputRef}
        className="chip-input"
        type="text"
        inputMode="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-label={label}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => onFocusChange(true)}
        onBlur={handleBlur}
        onPaste={handlePaste}
      />
      <span ref={contentRef} className="chip-input-content" aria-hidden="true">
        {inputValue}
      </span>
    </div>
  );
};

export default ChipInput;
