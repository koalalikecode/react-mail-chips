# React Mail Chips

A lightweight, customizable React component for managing email input as chips with keyboard navigation and email validation.

## Features

- 🎯 Email validation with duplicate checking
- ⌨️ Keyboard navigation and paste support
- 📦 Zero dependencies, TypeScript ready

## Table of Contents

- [Demo](#demo)
- [Installation](#installation)
- [Usage](#usage)
- [Props](#props)
- [Examples](#examples)
- [Behavior](#behavior)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## Demo

Try the interactive demo here: [https://react-mail-chips-js.vercel.app](https://react-mail-chips-js.vercel.app/)

## Installation

Install the library using npm:

```sh
npm install react-mail-chips
```

Or using yarn:

```sh
yarn add react-mail-chips
```

Works with React 18 and 19.

## Usage

Here's a basic example of how to use the ReactMailChips component:

```tsx
import React, { useState } from "react";
import { ReactMailChips } from "react-mail-chips";

const App = () => {
  const [emails, setEmails] = useState<string[]>([]);

  return (
    <div>
      <ReactMailChips 
        emails={emails} 
        setEmails={setEmails}
        placeholder="Enter email addresses..."
      />
    </div>
  );
};

export default App;
```

## Examples

### With Email Suggestions

```tsx
import React, { useState } from "react";
import { ReactMailChips } from "react-mail-chips";

const App = () => {
  const [emails, setEmails] = useState<string[]>([]);
  const suggestedEmails = [
    "john@example.com",
    "jane@example.com",
    "bob@example.com"
  ];

  return (
    <div>
      <ReactMailChips 
        emails={emails} 
        setEmails={setEmails}
        recommendedEmails={suggestedEmails}
        placeholder="Type to see suggestions..."
      />
    </div>
  );
};
```

### With Custom Styling

```tsx
import React, { useState } from "react";
import { ReactMailChips } from "react-mail-chips";
import "./styles.css";

const App = () => {
  const [emails, setEmails] = useState<string[]>([]);

  return (
    <div>
      <ReactMailChips 
        emails={emails} 
        setEmails={setEmails}
        className="custom-container"
        chipClassName="custom-chip"
        inputContainerClassName="custom-input"
      />
    </div>
  );
};
```

## Props

| Property                | Type                        | Description                                            | Default             |
| ----------------------- | --------------------------- | ------------------------------------------------------ | ------------------- |
| emails                  | `string[]`                  | An array of email strings.                             | Required            |
| setEmails               | `(emails:string[]) => void` | A function to update the emails array.                 | Required            |
| className               | `string?`                   | Additional class names for the container.              | `""`                |
| chipClassName           | `string?`                   | Additional class names for each chip.                  | `""`                |
| inputContainerClassName | `string?`                   | Additional class names for the input container.        | `""`                |
| placeholder             | `string?`                   | Placeholder text for the input field.                  | `""`                |
| delimiters              | `Delimiter[]?`              | Keys and characters that end an email.                 | `["Enter",",",";"]` |
| recommendedEmails       | `string[]?`                 | An array of email suggestions to display while typing. | `[]`                |

`Delimiter` is one of `","`, `";"`, `" "`, `"Enter"`, `"End"`, `"Insert"`, `"ArrowLeft"`, `"ArrowUp"`, `"ArrowRight"` and `"ArrowDown"`. The types `ReactMailChipsProps` and `Delimiter` are exported:

```ts
import type { Delimiter, ReactMailChipsProps } from "react-mail-chips";
```

## Behavior

- **Adding:** a delimiter, leaving the field or pasting adds every complete email. Text that is not an email stays in the field, so that it can be corrected.
- **Pasting:** lists separated by spaces, line breaks, commas or semicolons are split into chips.
- **Duplicates:** an email that is already in the list is not added again. Upper and lower case count as the same.
- **Enter in a form:** Enter submits the form only when the field is empty.
- **Removing:** click the × of a chip, press Enter or Space on it, or press Backspace in the empty field.
- **Suggestions:** choose one with the arrow keys and Enter, or with the mouse. Escape closes the list.

## Security

- Emails are rendered as text, so markup in them does nothing.
- The check only covers the form of an address, and only what is typed, pasted or picked. Values that you pass in `emails` and `recommendedEmails` are not checked, and requests can bypass the browser: check addresses again on your server before you send mail.
- The styles are added in a `<style>` element. With a Content Security Policy, `style-src` has to allow `'unsafe-inline'`, or the component shows without its styles.

## Contributing

```sh
npm test           # unit tests
npm run lint       # type check
npm run build      # writes dist/
npm run storybook
```

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the [MIT License](https://github.com/koalalikecode/react-mail-chips/blob/main/LICENSE)
