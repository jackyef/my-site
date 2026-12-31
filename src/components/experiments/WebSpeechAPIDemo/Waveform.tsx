import styles from './Waveform.module.css';

export function Waveform({ listening = false }: { listening?: boolean }) {
  return (
    <div
      aria-hidden
      className={
        'flex h-12 gap-[3px] items-center text-(--color-accent-text) ' +
        (listening ? styles.active : '')
      }
    >
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full bg-current"
          style={{
            // Keep the server markup and browser CSS serialization identical.
            height: Math.round(
              4 +
                40 *
                  Math.sin((i * Math.PI) / 36) ** 2 *
                  Math.abs(Math.sin(1.1 * i)),
            ),
            animationDelay: -i * 67 + 'ms',
          }}
        />
      ))}
    </div>
  );
}
