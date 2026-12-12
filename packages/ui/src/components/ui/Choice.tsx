"use client";
import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import "./kit.css";

type Props = {
  children: ReactNode;
  name?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;

  id?: string;
  className?: string;
  "aria-label"?: string;
  onValueChange?: (value: string) => void;
};
type Option = { value: string; text: string; disabled: boolean };

export function Choice({
  children,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  id,
  className,
  "aria-label": label,
}: Props) {
  const options = Children.toArray(children).flatMap((child) => {
    if (
      !isValidElement<{
        value?: string;
        children: ReactNode;
        disabled?: boolean;
      }>(child)
    )
      return [];
    const text = Children.toArray(child.props.children).join("");
    return [
      {
        text,
        value: String(child.props.value ?? text),
        disabled: !!child.props.disabled,
      },
    ];
  });
  const [local, setLocal] = useState(defaultValue);
  const current = value ?? local ?? options.find((o) => !o.disabled)?.value;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const uid = useId();
  const trigger = useRef<HTMLButtonElement>(null),
    menu = useRef<HTMLDivElement>(null),
    search = useRef({ at: 0, text: "" });
  useEffect(() => {
    const form = trigger.current?.form;
    if (!form) return;
    const reset = () => { setLocal(defaultValue); setOpen(false); };
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [defaultValue]);
  function choose(option: Option | undefined) {
    if (!option || option.disabled) return;
    setLocal(option.value);
    onValueChange?.(option.value);
    setOpen(false);
    trigger.current?.focus();
  }
  function start() {
    if (disabled || !options.some(o => !o.disabled)) return;
    trigger.current?.focus({preventScroll:true});
    setActive(
      Math.max(
        0,
        options.findIndex((o) => o.value === current),
      ),
    );
    setOpen(true);
  }
  function step(direction: number) {
    for (let offset = 1; offset <= options.length; offset++) {
      const i = (active + direction * offset + options.length) % options.length;
      if (!options[i].disabled) {
        setActive(i);
        return;
      }
    }
  }
  function key(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (["ArrowDown", "ArrowUp", "Home", "End", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      if (!open) {
        start();
        return;
      }
      if (e.key === "Enter" || e.key === " ") choose(options[active]);
      else if (e.key === "Home")
        setActive(options.findIndex((o) => !o.disabled));
      else if (e.key === "End")
        setActive(options.reduce((a, o, i) => (o.disabled ? a : i), 0));
      else step(e.key === "ArrowDown" ? 1 : -1);
      return;
    }
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const t = Date.now();
      const query =
        (t - search.current.at < 550 ? search.current.text : "") +
        e.key.toLowerCase();
      search.current = { text: query, at: t };
      const i = options.findIndex(
        (o) => !o.disabled && o.text.toLowerCase().startsWith(query),
      );
      if (i >= 0) {
        if (!open) start();
        setActive(i);
      }
    }
  }
  useEffect(() => {
    const node = menu.current,
      button = trigger.current;
    if (!open || !node || !button) return;
    const place = () => {
      const r = button.getBoundingClientRect(),
        width = Math.min(innerWidth - 16, Math.max(r.width, 180)),
        below = innerHeight - r.bottom - 12,
        above = r.top - 12;
      const up = below < 160 && above > below;
      node.style.width = width + "px";
      node.style.maxHeight =
        Math.max(50, Math.min(300, up ? above : below)) + "px";
      node.style.left =
        Math.min(innerWidth - width - 8, Math.max(8, r.left)) + "px";
      node.style.top = up ? "auto" : r.bottom + 5 + "px";
      node.style.bottom = up ? innerHeight - r.top + 5 + "px" : "auto";
    };
    node.showPopover?.();
    place();
    const outside = (e: PointerEvent) => {
      if (
        !node.contains(e.target as Node) &&
        !button.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      node.hidePopover?.();
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);
  useEffect(() => {
    if (open)
      menu.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);
  return (
    <span className={"ux-choice " + (className || "")}>
      {name && (
        <input
          type="hidden"
          name={name}
          value={current ?? ""}
          disabled={disabled}
        />
      )}
      <button
        ref={trigger}
        className="ux-trigger"
        type="button"
        id={id}
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={uid}
        aria-activedescendant={open ? uid + "-" + active : undefined}
        disabled={disabled}
        onKeyDown={key}
        onBlur={() => setOpen(false)}
        onClick={() => (open ? setOpen(false) : start())}
      >
        {options.find((o) => o.value === current)?.text || "Choose an option"}
        <i aria-hidden="true" />
      </button>
      {open && (
        <div
          id={uid}
          ref={menu}
          role="listbox"
          aria-label={label || name || "Options"}
          popover="manual"
          className="ux-options"
          onPointerDown={(e) => e.preventDefault()}
        >
          {options.map((o, i) => (
            <div
              key={o.value}
              id={uid + "-" + i}
              role="option"
              aria-selected={o.value === current}
              aria-disabled={o.disabled}
              data-active={i === active}
              onPointerMove={() => !o.disabled && setActive(i)}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                choose(o);
              }}
            >
              {o.text}
              <span aria-hidden="true">{o.value === current ? "✓" : ""}</span>
            </div>
          ))}
        </div>
      )}
    </span>
  );
}
