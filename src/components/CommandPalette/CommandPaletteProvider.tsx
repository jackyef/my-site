import {
  createContext,
  Dispatch,
  SetStateAction,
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
  const [isOpen, setIsOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  // Keep the ⌘K / Ctrl+K listener in the provider so the heavy Dialog chunk
  // only loads the first time the palette actually opens.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey && event.key === 'k') ||
        (event.ctrlKey && event.key === 'k')
      ) {
        event.preventDefault();

        setIsOpen((prev) => {
          if (!prev && document.activeElement instanceof HTMLElement) {
            openerRef.current = document.activeElement;
          }
          return !prev;
        });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <CommandPaletteContext.Provider value={{ isOpen, setIsOpen, openerRef }}>
      <div id="__commandPaletteContainer">{children}</div>
    </CommandPaletteContext.Provider>
  );
};
