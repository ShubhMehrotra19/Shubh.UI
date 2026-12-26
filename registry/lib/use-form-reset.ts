import { useEffect, useEffectEvent, useState } from "react";

/**
 * Follows the form that holds the element with this id. Returns a key that
 * changes on each reset: give it to a control, so it starts again from its default.
 */
export function useFormReset(id: string, onReset?: () => void) {
  const [key, setKey] = useState(0);
  const reset = useEffectEvent(() => {
    setKey((last) => last + 1);
    onReset?.();
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function handleReset(event: Event) {
      if (document.getElementById(id)?.closest("form") !== event.target) return;
      // Afterwards, when the browser has emptied the fields and nothing has stopped it.
      timer = setTimeout(() => event.defaultPrevented || reset());
    }
    document.addEventListener("reset", handleReset);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("reset", handleReset);
    };
  }, [id]);

  return key;
}
