import React, { createContext, useContext, useState, useEffect } from "react";

interface BlockedUserContextType {
  isBlocked: boolean;
  blockedMessage: string | null;
  blockUser: (message: string) => void;
  unblockUser: () => void;
}

const BlockedUserContext = createContext<BlockedUserContextType | undefined>(
  undefined
);

export const useBlockedUser = () => {
  const context = useContext(BlockedUserContext);
  if (!context) {
    throw new Error(
      "useBlockedUser must be used within a BlockedUserProvider"
    );
  }
  return context;
};

interface BlockedUserProviderProps {
  children: React.ReactNode;
}

export const BlockedUserProvider: React.FC<BlockedUserProviderProps> = ({
  children,
}) => {
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);

  // Check if user is blocked on mount (from storage)
  useEffect(() => {
    const blocked = localStorage.getItem("knovista-blocked");
    const message = localStorage.getItem("knovista-blocked-message");

    if (blocked === "true") {
      setIsBlocked(true);
      setBlockedMessage(
        message || "Your account has been blocked. Please contact support."
      );
    }
  }, []);

  const blockUser = (message: string) => {
    setIsBlocked(true);
    setBlockedMessage(message);

    // Persist blocked status
    localStorage.setItem("knovista-blocked", "true");
    localStorage.setItem("knovista-blocked-message", message);

    // Clear authentication data
    localStorage.removeItem("knovista-token");
    localStorage.removeItem("knovista-user");
    sessionStorage.removeItem("knovista-token");
    sessionStorage.removeItem("knovista-user");
  };

  const unblockUser = () => {
    setIsBlocked(false);
    setBlockedMessage(null);

    // Remove blocked status from storage
    localStorage.removeItem("knovista-blocked");
    localStorage.removeItem("knovista-blocked-message");
  };

  return (
    <BlockedUserContext.Provider
      value={{ isBlocked, blockedMessage, blockUser, unblockUser }}
    >
      {children}
    </BlockedUserContext.Provider>
  );
};
