import { useMemo, useRef } from "react";

type LongPressOptions = {
  delay?: number;
  onLongPress: () => void;
  onClick: () => void;
};

export const useLongPress = ({ delay = 420, onLongPress, onClick }: LongPressOptions) => {
  const timerRef = useRef<number | null>(null);
  const isLongPressRef = useRef(false);

  return useMemo(
    () => ({
      onMouseDown: () => {
        isLongPressRef.current = false;
        timerRef.current = window.setTimeout(() => {
          isLongPressRef.current = true;
          onLongPress();
        }, delay);
      },
      onMouseUp: () => {
        if (timerRef.current) {
          window.clearTimeout(timerRef.current);
        }
      },
      onMouseLeave: () => {
        if (timerRef.current) {
          window.clearTimeout(timerRef.current);
        }
      },
      onTouchStart: () => {
        isLongPressRef.current = false;
        timerRef.current = window.setTimeout(() => {
          isLongPressRef.current = true;
          onLongPress();
        }, delay);
      },
      onTouchEnd: () => {
        if (timerRef.current) {
          window.clearTimeout(timerRef.current);
        }

        if (!isLongPressRef.current) {
          onClick();
        }
      },
      onClick: (event: React.MouseEvent) => {
        if (isLongPressRef.current) {
          event.preventDefault();
          event.stopPropagation();
          isLongPressRef.current = false;
          return;
        }

        onClick();
      },
    }),
    [delay, onClick, onLongPress],
  );
};
