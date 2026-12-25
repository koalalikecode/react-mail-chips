# Changelog

## 1.1.0 (2026-12-24)

### Fixed

- Typing fast could add a wrong address: `a@x.com,` became `a@x.co` when the comma went down before the `m` was up.
- Enter adds the email without submitting the form around the component. It submits the form only when the field is empty.
- Delimiters work with on-screen keyboards that do not report keys, as on Android.
- Text from autofill, dictation or drag and drop is no longer ignored.
- Enter that confirms the text of an input method (Chinese, Japanese, Vietnamese...) does not add an email.
- Pasting goes to the caret and replaces the selection. Repeated emails are added once, and text that is not an email stays in the field instead of getting lost.
- Pasting the end of an address no longer leaves invisible text behind that turns into a second, wrong chip.
- Leaving the field adds an email with spaces around it.
- Emails that differ only in case count as duplicates.
- Backspace held down to clear the text no longer goes on to remove chips.
- Suggestions close when the field loses the focus, stay closed after Escape, keep the selected item when the parent renders again, and do not repeat.
- The suggestion list stays below the field when the field moves to a new line.
- A mouse that rests where the suggestions open no longer selects one, which made Enter add it instead of the typed email.
- Chips can be removed with the keyboard. The × is now a `<button class="remove-chip-btn">` instead of a `<span>`.
- Long emails wrap inside the box, and the box is no longer 18px wider than its parent on pages without `box-sizing: border-box`.
- Lists with duplicate emails no longer cause React warnings.

### Changed

- The email check accepts apostrophes (`o'brien@example.ie`) and international domains (`xn--p1ai`), and rejects misplaced dots and hyphens (`a..b@x.com`, `a@x..com`, `a@-x.com`) and addresses that are too long.
- React 19 and all versions of React 18 are supported. Before, npm refused to install the package next to them.
- The types `ReactMailChipsProps` and `Delimiter` are exported.
- The package on npm no longer contains the demo.
