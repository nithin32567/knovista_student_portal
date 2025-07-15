import { useState, useEffect, useCallback } from "react";

type SetValue<T> = T | ((val: T) => T);

export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: SetValue<T>) => void, () => void] {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // Get from local storage by key
      const item = window.localStorage.getItem(key);
      // Parse stored json or if none return initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // If error also return initialValue
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists the new value to localStorage
  const setValue = useCallback(
    (value: SetValue<T>) => {
      try {
        // Allow value to be a function so we have the same API as useState
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;

        // Save state
        setStoredValue(valueToStore);

        // Save to local storage
        window.localStorage.setItem(key, JSON.stringify(valueToStore));

        // Dispatch custom event for cross-tab communication
        window.dispatchEvent(
          new CustomEvent("localStorage", {
            detail: {
              key,
              newValue: valueToStore,
            },
          })
        );
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  // Remove item from localStorage
  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);

      // Dispatch custom event for cross-tab communication
      window.dispatchEvent(
        new CustomEvent("localStorage", {
          detail: {
            key,
            newValue: null,
          },
        })
      );
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Listen for changes to this localStorage key from other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent | CustomEvent) => {
      if ("detail" in e) {
        // Custom event from our own tab
        if (e.detail.key === key) {
          if (e.detail.newValue === null) {
            setStoredValue(initialValue);
          } else {
            setStoredValue(e.detail.newValue);
          }
        }
      } else {
        // Native storage event from other tabs
        if (e.key === key) {
          if (e.newValue === null) {
            setStoredValue(initialValue);
          } else {
            try {
              setStoredValue(JSON.parse(e.newValue));
            } catch (error) {
              console.error(
                `Error parsing localStorage value for key "${key}":`,
                error
              );
            }
          }
        }
      }
    };

    // Listen for storage events from other tabs
    window.addEventListener("storage", handleStorageChange);

    // Listen for custom events from current tab
    window.addEventListener(
      "localStorage",
      handleStorageChange as EventListener
    );

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "localStorage",
        handleStorageChange as EventListener
      );
    };
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}

// Hook for session storage
export function useSessionStorage<T>(
  key: string,
  initialValue: T
): [T, (value: SetValue<T>) => void, () => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading sessionStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: SetValue<T>) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting sessionStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  const removeValue = useCallback(() => {
    try {
      window.sessionStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing sessionStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}

// Hook for storage with expiration
export function useStorageWithExpiry<T>(
  key: string,
  initialValue: T,
  expiryInMinutes: number = 60
): [T | null, (value: T) => void, () => void] {
  const [value, setValue] = useState<T | null>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed = JSON.parse(item);
      const now = new Date().getTime();

      if (now > parsed.expiry) {
        window.localStorage.removeItem(key);
        return initialValue;
      }

      return parsed.value;
    } catch (error) {
      console.error(`Error reading expired localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValueWithExpiry = useCallback(
    (newValue: T) => {
      try {
        const now = new Date().getTime();
        const expiry = now + expiryInMinutes * 60 * 1000;

        const item = {
          value: newValue,
          expiry: expiry,
        };

        window.localStorage.setItem(key, JSON.stringify(item));
        setValue(newValue);
      } catch (error) {
        console.error(
          `Error setting expired localStorage key "${key}":`,
          error
        );
      }
    },
    [key, expiryInMinutes]
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      setValue(initialValue);
    } catch (error) {
      console.error(`Error removing expired localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [value, setValueWithExpiry, removeValue];
}

// Hook for storing objects with validation
export function useValidatedStorage<T>(
  key: string,
  initialValue: T,
  validator: (value: any) => value is T,
  storage: "localStorage" | "sessionStorage" = "localStorage"
): [T, (value: SetValue<T>) => void, () => void] {
  const storageObject =
    storage === "localStorage" ? window.localStorage : window.sessionStorage;

  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = storageObject.getItem(key);
      if (!item) return initialValue;

      const parsed = JSON.parse(item);

      if (validator(parsed)) {
        return parsed;
      } else {
        console.warn(
          `Stored value for key "${key}" failed validation, using initial value`
        );
        storageObject.removeItem(key);
        return initialValue;
      }
    } catch (error) {
      console.error(`Error reading validated storage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: SetValue<T>) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;

        if (!validator(valueToStore)) {
          console.error(`Value for key "${key}" failed validation`);
          return;
        }

        setStoredValue(valueToStore);
        storageObject.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting validated storage key "${key}":`, error);
      }
    },
    [key, storedValue, validator, storageObject]
  );

  const removeValue = useCallback(() => {
    try {
      storageObject.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing validated storage key "${key}":`, error);
    }
  }, [key, initialValue, storageObject]);

  return [storedValue, setValue, removeValue];
}

// Utility functions
export const clearAllStorage = () => {
  try {
    window.localStorage.clear();
    window.sessionStorage.clear();
  } catch (error) {
    console.error("Error clearing storage:", error);
  }
};

export const getStorageSize = (
  storage: "localStorage" | "sessionStorage" = "localStorage"
) => {
  const storageObject =
    storage === "localStorage" ? window.localStorage : window.sessionStorage;
  let total = 0;

  for (let key in storageObject) {
    if (storageObject.hasOwnProperty(key)) {
      total += storageObject[key].length + key.length;
    }
  }

  return total;
};

export const isStorageAvailable = (
  type: "localStorage" | "sessionStorage" = "localStorage"
) => {
  try {
    const storage = window[type];
    const test = "__storage_test__";
    storage.setItem(test, test);
    storage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};
