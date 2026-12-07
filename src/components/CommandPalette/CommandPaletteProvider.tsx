import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

type CommandPaletteProviderProps = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  /** Element that had focus before the palette opened; restored on close. */
  openerRef: React.MutableRefObject<HTMLElement | null>;
};

export const CommandPaletteContext = createContext<CommandPaletteProviderProps>(
  {
    isOpen: false,
    setIsOpen: () => {},
    openerRef: { current: null },
  },
);

interface Props {
  children?: React.ReactNode;
}

export const CommandPaletteProvider = ({ children }: Props) => {
  const [isOpen, setIsOpenState] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  // Capture the focused element *before* the dialog mounts and autofocuses
  // the search input — including sidebar / FAB openers, not just ⌘K.
  // Always replace on a fresh open so a cancelled first open (chunk never
  // mounted, so onCloseAutoFocus never cleared the ref) cannot stick a
  // stale opener onto the next open.
  const setIsOpen = useCallback<Dispatch<SetStateAction<boolean>>>((value) => {
    setIsOpenState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      if (next && !prev && document.activeElement instanceof HTMLElement) {
        openerRef.current = document.activeElement;
      }
      return next;
    });
  }, []);

  // Keep the ⌘K / Ctrl+K listener in the provider so the heavy Dialog chunk
  // only loads the first time the palette actually opens.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey && event.key === 'k') ||
        (event.ctrlKey && event.key === 'k')
      ) {
        event.preventDefault();

        setIsOpen((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setIsOpen]);

  return (
    <CommandPaletteContext.Provider value={{ isOpen, setIsOpen, openerRef }}>
      <div id="__commandPaletteContainer">{children}</div>
    </CommandPaletteContext.Provider>
  );
};
