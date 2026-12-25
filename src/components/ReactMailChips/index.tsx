import { MouseEvent, useEffect, useRef, useState } from "react";
import Chip from "../Chip";
import ChipInput from "../ChipInput";
import RecommendationList from "../RecommendationList";
import { useKeyboardNavigation } from "../../hooks/useKeyboardNavigation";
import "./ReactMailChips.styles.css";
import ReactMailChipsProps from "./ReactMailChips.type";
import { checkEmailExist, uniqueEmails } from "../../utils";

// Constants
const MAX_RECOMMENDATIONS = 5;
const RECOMMENDATIONS_OFFSET = {
  LEFT: -24,
  TOP: 28,
} as const;

// Types
type RecommendationPosition = {
  left: number;
  top: number;
} | null;

/**
 * ReactMailChips component for handling email input with chips and recommendations
 */
const ReactMailChips = ({
  emails,
  setEmails,
  className = "",
  chipClassName = "",
  inputContainerClassName = "",
  placeholder = "",
  delimiters = ["Enter", ",", ";"],
  recommendedEmails = [],
}: ReactMailChipsProps) => {
  const [inputValue, setInputValue] = useState<string>("");
  const [contentWidth, setContentWidth] = useState<number>(0);
  const [hasFocus, setHasFocus] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [recommendationsPosition, setRecommendationsPosition] = useState<RecommendationPosition>(null);
  const chipInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const query = inputValue.trim().toLowerCase();
  const filteredRecommendations = query
    ? uniqueEmails(
        (recommendedEmails ?? []).filter((email) => email.toLowerCase().includes(query)),
        emails
      ).slice(0, MAX_RECOMMENDATIONS)
    : [];
  const showRecommendations = hasFocus && !isDismissed && filteredRecommendations.length > 0;

  const { selectedIndex, setSelectedIndex, handleKeyDown } = useKeyboardNavigation({
    showRecommendations,
    filteredRecommendations,
    onSelect: selectRecommendation,
    onClose: () => {
      setIsDismissed(true);
      setSelectedIndex(-1);
    },
  });

  // Runs after every render, because the text, the chips and the width of the page all move the input.
  useEffect(() => {
    if (!showRecommendations || !chipInputRef.current || !containerRef.current) return;

    const input = chipInputRef.current.getBoundingClientRect();
    const container = containerRef.current.getBoundingClientRect();
    const left = input.left - container.left + RECOMMENDATIONS_OFFSET.LEFT;
    const top = input.top - container.top + RECOMMENDATIONS_OFFSET.TOP;
    setRecommendationsPosition((prev) =>
      prev && prev.left === left && prev.top === top ? prev : { left, top }
    );
  });

  function changeInputValue(value: string) {
    setInputValue(value);
    setIsDismissed(false);
    setSelectedIndex(-1);
  }

  function selectRecommendation(email: string) {
    if (!email || checkEmailExist(email, emails)) return;

    setEmails([...emails, email]);
    changeInputValue("");
  }

  function deleteChip(event: MouseEvent<HTMLButtonElement>, index: number) {
    setEmails(emails.filter((_, i) => i !== index));
    // The button is gone. After a key press (detail 0), let the user go on from the input.
    if (event.detail === 0) chipInputRef.current?.focus();
  }

  const isPlaceHolderVisible =
    inputValue.length === 0 && emails.length === 0 && placeholder.length > 0;

  return (
    <div className={`react-mail-chips ${className}`} ref={containerRef}>
      {isPlaceHolderVisible && (
        <span className="placeholder" aria-hidden="true">{placeholder}</span>
      )}
      {emails.map((email, index) => (
        <Chip
          // `emails` comes from outside and may hold duplicates
          key={`${email} ${index}`}
          content={email}
          className={chipClassName}
          deleteByIndex={(event) => deleteChip(event, index)}
        />
      ))}
      {showRecommendations && recommendationsPosition && (
        <div
          className="email-recommendations"
          style={{
            left: `${recommendationsPosition.left}px`,
            top: `${recommendationsPosition.top}px`,
          }}
        >
          <RecommendationList
            recommendations={filteredRecommendations}
            selectedIndex={selectedIndex}
            onSelect={selectRecommendation}
            onHover={setSelectedIndex}
          />
        </div>
      )}
      <ChipInput
        emails={emails}
        setEmails={setEmails}
        inputValue={inputValue}
        inputRef={chipInputRef}
        setInputValue={changeInputValue}
        contentWidth={contentWidth}
        setContentWidth={setContentWidth}
        label={placeholder || "Email addresses"}
        inputContainerClassName={inputContainerClassName}
        delimiters={delimiters}
        onKeyDown={handleKeyDown}
        onFocusChange={setHasFocus}
      />
    </div>
  );
};

export default ReactMailChips;
