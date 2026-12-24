import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ReactMailChips } from "./index";

// jsdom has no layout
Element.prototype.scrollIntoView = () => {};

type Props = Partial<React.ComponentProps<typeof ReactMailChips>>;

function setup(props: Props = {}, initial: string[] = []) {
  const user = userEvent.setup();
  const onChange = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  let rerenderParent = () => {};

  const App = () => {
    const [emails, setEmails] = useState(initial);
    const [, tick] = useState(0);
    rerenderParent = () => act(() => tick((n) => n + 1));
    return (
      <form onSubmit={onSubmit}>
        <ReactMailChips
          {...props}
          // A new array on every render, as in the README
          recommendedEmails={props.recommendedEmails && [...props.recommendedEmails]}
          emails={emails}
          setEmails={(next) => {
            onChange(next);
            setEmails(next);
          }}
        />
        <button>Send</button>
      </form>
    );
  };

  const { container } = render(<App />, { wrapper: StrictMode });
  const input = container.querySelector("input")!;
  return {
    user,
    input,
    container,
    onChange,
    onSubmit,
    rerenderParent: () => rerenderParent(),
    chips: () => Array.from(container.querySelectorAll(".chip")).map((chip) => chip.textContent),
    options: () => Array.from(container.querySelectorAll(".email-recommendation-item")).map((item) => item.textContent),
    selected: () => container.querySelector(".email-recommendation-item.selected")?.textContent,
    placeholder: () => container.querySelector(".placeholder")?.textContent,
  };
}

describe("typing", () => {
  it.each([["Enter", "{Enter}"], [",", ","], [";", ";"]])("%s adds the email", async (_name, key) => {
    const t = setup();
    await t.user.type(t.input, `a@x.com${key}`);
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
  });

  it("adds the email when the next key goes down before the last one is up", async () => {
    const t = setup();
    await t.user.type(t.input, "a@x.co{m>},{/m}");
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
  });

  it("works with keyboards that do not report keys, as on Android", () => {
    const t = setup();
    for (const value of ["a@x.com", "a@x.com,"]) {
      fireEvent.keyDown(t.input, { key: "Unidentified", keyCode: 229 });
      fireEvent.input(t.input, { target: { value } });
      fireEvent.keyUp(t.input, { key: "Unidentified", keyCode: 229 });
    }
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
  });

  it("does not take an unfinished email after text that is not one", async () => {
    const t = setup();
    await t.user.type(t.input, "abc,b@x.co");
    expect(t.chips()).toEqual([]);
    await t.user.type(t.input, "m,");
    expect(t.chips()).toEqual(["b@x.com"]);
    expect(t.input.value).toBe("abc");
  });

  it("keeps text that is not an email", async () => {
    const t = setup();
    await t.user.type(t.input, "abc{Enter}");
    expect(t.chips()).toEqual([]);
    expect(t.input.value).toBe("abc");
  });

  it("clears an email that is already there, whatever its case", async () => {
    const t = setup({}, ["a@x.com"]);
    await t.user.type(t.input, "A@X.com{Enter}");
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
    // Nothing invisible may be left: the next Backspace deletes the chip
    await t.user.keyboard("{Backspace}");
    expect(t.chips()).toEqual([]);
  });

  it("follows text that arrives without a key, such as autofill, drag and drop or dictation", async () => {
    const t = setup({ placeholder: "Emails" });
    fireEvent.input(t.input, { target: { value: "a@x.com" } });
    expect(t.placeholder()).toBeUndefined();
    fireEvent.blur(t.input);
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("does not add an email while an input method is composing", () => {
    const t = setup();
    fireEvent.input(t.input, { target: { value: "a@x.com" } });
    fireEvent.keyDown(t.input, { key: "Enter", isComposing: true, keyCode: 229 });
    fireEvent.keyUp(t.input, { key: "Enter", isComposing: true, keyCode: 229 });
    expect(t.chips()).toEqual([]);
  });

  it("supports a space and navigation keys as delimiters", async () => {
    const t = setup({ delimiters: [" ", "ArrowRight"] });
    await t.user.type(t.input, " a@x.com b@x.com{ArrowRight}c@x.com{Enter}");
    expect(t.chips()).toEqual(["a@x.com", "b@x.com"]);
    expect(t.input.value).toBe("c@x.com");
  });
});

describe("form", () => {
  it("Enter adds the email without submitting the form", async () => {
    const t = setup();
    await t.user.type(t.input, "a@x.com{Enter}");
    expect(t.onSubmit).not.toHaveBeenCalled();
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("Enter does not submit text that is not an email", async () => {
    const t = setup();
    await t.user.type(t.input, "abc{Enter}");
    expect(t.onSubmit).not.toHaveBeenCalled();
  });

  it("Enter submits the form when there is nothing to add", async () => {
    const t = setup({}, ["a@x.com"]);
    await t.user.type(t.input, "{Enter}");
    expect(t.onSubmit).toHaveBeenCalledTimes(1);
  });

  it("removing a chip does not submit the form", async () => {
    const t = setup({}, ["a@x.com", "b@x.com"]);
    await t.user.click(t.container.querySelector(".remove-chip-btn")!);
    expect(t.onSubmit).not.toHaveBeenCalled();
    expect(t.chips()).toEqual(["b@x.com"]);
  });
});

describe("leaving the field", () => {
  it("adds the email, also with spaces around it", async () => {
    const t = setup();
    await t.user.type(t.input, " a@x.com ");
    await t.user.tab();
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
  });

  it("closes the suggestions and shows them again on return", async () => {
    const t = setup({ recommendedEmails: ["john@x.com"] });
    await t.user.type(t.input, "jo");
    expect(t.options()).toEqual(["john@x.com"]);
    fireEvent.blur(t.input);
    expect(t.options()).toEqual([]);
    fireEvent.focus(t.input);
    expect(t.options()).toEqual(["john@x.com"]);
  });
});

describe("Backspace", () => {
  it("removes the last chip when the field is empty", async () => {
    const t = setup({}, ["a@x.com", "b@x.com"]);
    await t.user.type(t.input, "{Backspace}");
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("edits the text first", async () => {
    const t = setup({}, ["a@x.com"]);
    await t.user.type(t.input, "b{Backspace}");
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
  });

  it("does not remove chips when it is held to clear the text", async () => {
    const t = setup({}, ["a@x.com"]);
    await t.user.type(t.input, "bc{Backspace>5/}");
    expect(t.input.value).toBe("");
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("does not call setEmails without chips", async () => {
    const t = setup();
    await t.user.type(t.input, "{Backspace}");
    expect(t.onChange).not.toHaveBeenCalled();
  });
});

describe("paste", () => {
  it("adds every email once", async () => {
    const t = setup({}, ["a@x.com"]);
    await t.user.click(t.input);
    await t.user.paste("a@x.com, b@x.com; B@x.com\nc@x.com\tb@x.com");
    expect(t.chips()).toEqual(["a@x.com", "b@x.com", "c@x.com"]);
    expect(t.onChange).toHaveBeenCalledTimes(1);
  });

  it("keeps what is not an email in the field instead of dropping it", async () => {
    const t = setup();
    await t.user.click(t.input);
    await t.user.paste("a@x.com, bob@gmail, c@x.com");
    expect(t.chips()).toEqual(["a@x.com", "c@x.com"]);
    expect(t.input.value).toBe("bob@gmail");
  });

  it("keeps the text typed before", async () => {
    const t = setup();
    await t.user.type(t.input, "john");
    await t.user.paste("a@x.com, b@x.com");
    expect(t.chips()).toEqual(["a@x.com", "b@x.com"]);
    expect(t.input.value).toBe("john");
  });

  it("completes the typed text and leaves nothing behind", async () => {
    const t = setup();
    await t.user.type(t.input, "a@x.co");
    await t.user.paste("m");
    expect(t.chips()).toEqual(["a@x.com"]);
    expect(t.input.value).toBe("");
    fireEvent.blur(t.input);
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("text that is not an email goes to the caret and replaces the selection", async () => {
    const t = setup({ placeholder: "Emails" });
    await t.user.type(t.input, "abcd");
    t.input.setSelectionRange(1, 3);
    await t.user.paste("XY");
    expect(t.input.value).toBe("aXYd");
    await t.user.clear(t.input);
    await t.user.paste("john");
    expect(t.placeholder()).toBeUndefined();
    await t.user.type(t.input, "@x.com{Enter}");
    expect(t.chips()).toEqual(["john@x.com"]);
  });

  it("an email in the middle of other text completes it at the caret", async () => {
    const t = setup();
    await t.user.type(t.input, "a@.com");
    t.input.setSelectionRange(2, 2);
    await t.user.paste("x");
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("handles 20,000 emails quickly", () => {
    // setEmails does not render the chips, so that only the parsing is measured
    const setEmails = vi.fn();
    render(<ReactMailChips emails={[]} setEmails={setEmails} />);
    const text = Array.from({ length: 20000 }, (_, i) => `user${i % 19000}@x.com`).join(",");
    const start = performance.now();
    fireEvent.paste(screen.getByRole("textbox"), { clipboardData: { getData: () => text } });
    expect(performance.now() - start).toBeLessThan(300);
    expect(setEmails.mock.calls[0][0]).toHaveLength(19000);
  });
});

describe("suggestions", () => {
  const recommendedEmails = ["john@x.com", "jane@x.com", "john@x.com", "bob@y.com"];

  it("filters by text and leaves out duplicates and added emails", async () => {
    const t = setup({ recommendedEmails }, ["Jane@x.com"]);
    await t.user.type(t.input, " x.com");
    expect(t.options()).toEqual(["john@x.com"]);
  });

  it("adds the suggestion picked with the keyboard, without submitting", async () => {
    const t = setup({ recommendedEmails });
    await t.user.type(t.input, "j{ArrowDown}{ArrowDown}{Enter}");
    expect(t.chips()).toEqual(["jane@x.com"]);
    expect(t.input.value).toBe("");
    expect(t.onSubmit).not.toHaveBeenCalled();
  });

  it("adds the suggestion that is clicked and keeps the focus", async () => {
    const t = setup({ recommendedEmails });
    await t.user.type(t.input, "bo");
    await t.user.click(screen.getByText("bob@y.com"));
    expect(t.chips()).toEqual(["bob@y.com"]);
    expect(document.activeElement).toBe(t.input);
    expect(t.options()).toEqual([]);
  });

  it("keeps the selection when the parent renders again", async () => {
    const t = setup({ recommendedEmails });
    await t.user.type(t.input, "j{ArrowDown}");
    expect(t.selected()).toBe("john@x.com");
    t.rerenderParent();
    expect(t.selected()).toBe("john@x.com");
  });

  it("Escape closes the list until the text changes", async () => {
    const t = setup({ recommendedEmails });
    await t.user.type(t.input, "j{Escape}");
    expect(t.options()).toEqual([]);
    t.rerenderParent();
    expect(t.options()).toEqual([]);
    await t.user.type(t.input, "o");
    expect(t.options()).toEqual(["john@x.com"]);
  });

  it("a mouse that rests where the list opens does not pick a suggestion", async () => {
    const t = setup({ recommendedEmails: ["a@x.com.vn"] });
    await t.user.type(t.input, "a@x.com");
    // Browsers send this when an element appears under the pointer
    fireEvent.mouseOver(screen.getByText("a@x.com.vn"));
    expect(t.selected()).toBeUndefined();
    await t.user.keyboard("{Enter}");
    expect(t.chips()).toEqual(["a@x.com"]);
  });

  it("moving the mouse over a suggestion selects it", async () => {
    const t = setup({ recommendedEmails });
    await t.user.type(t.input, "j");
    fireEvent.mouseMove(screen.getByText("jane@x.com"));
    expect(t.selected()).toBe("jane@x.com");
  });

  it("Enter adds a typed email while suggestions are open", async () => {
    const t = setup({ recommendedEmails: ["a@x.com.vn"] });
    await t.user.type(t.input, "a@x.com{Enter}");
    expect(t.chips()).toEqual(["a@x.com"]);
  });
});

describe("chips", () => {
  it("can be removed with the keyboard and named by a screen reader", async () => {
    const t = setup({}, ["a@x.com", "b@x.com"]);
    screen.getByRole("button", { name: "Remove a@x.com" }).focus();
    await t.user.keyboard("{Enter}");
    expect(t.chips()).toEqual(["b@x.com"]);
  });

  it("removes only the chip that is clicked when the list holds duplicates", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const t = setup({}, ["a@x.com", "b@x.com", "a@x.com"]);
    await t.user.click(t.container.querySelectorAll(".remove-chip-btn")[2]);
    expect(t.chips()).toEqual(["a@x.com", "b@x.com"]);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it("shows markup as text", () => {
    const t = setup({}, ['<img src=x onerror="alert(1)">@x.com']);
    expect(t.container.querySelector("img")).toBeNull();
    expect(t.chips()).toEqual(['<img src=x onerror="alert(1)">@x.com']);
  });

  it("the field has a name for screen readers", () => {
    const t = setup({ placeholder: "To" });
    expect(within(t.container).getByRole("textbox", { name: "To" })).toBe(t.input);
  });
});
