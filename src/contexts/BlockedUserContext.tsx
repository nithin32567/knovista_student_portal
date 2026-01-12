import React, { createContext, useContext, useState, useEffect } from "react";

export interface BlockedUserData {
  message: string;
  reason?: string;
  description?: string;
  blocked_at?: string;
}

interface BlockedUserContextType {
  isBlocked: boolean;
  blockedMessage: string | null;
  blockedData: BlockedUserData | null;
  blockUser: (data: BlockedUserData) => void;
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
  const [blockedData, setBlockedData] = useState<BlockedUserData | null>(null);

  // Check if user is blocked on mount (from storage)
  useEffect(() => {
    const blocked = localStorage.getItem("knovista-blocked");
    const storedData = localStorage.getItem("knovista-blocked-data");

    if (blocked === "true" && storedData) {
      try {
        const data = JSON.parse(storedData);
        setIsBlocked(true);
        setBlockedMessage(data.message);
        setBlockedData(data);
      } catch (error) {
        // Fallback for old format
        const message = localStorage.getItem("knovista-blocked-message");
        setIsBlocked(true);
        setBlockedMessage(
          message || "Your account has been blocked. Please contact support."
        );
      }
    }
  }, []);

  const blockUser = (data: BlockedUserData) => {
    setIsBlocked(true);
    setBlockedMessage(data.message);
    setBlockedData(data);

    // Persist blocked status
    localStorage.setItem("knovista-blocked", "true");
    localStorage.setItem("knovista-blocked-data", JSON.stringify(data));

    // Clear authentication data
    localStorage.removeItem("knovista-token");
    localStorage.removeItem("knovista-user");
    localStorage.removeItem("knovista-intern-type");
    sessionStorage.removeItem("knovista-token");
    sessionStorage.removeItem("knovista-user");
    sessionStorage.removeItem("knovista-intern-type");
  };

  const unblockUser = () => {
    setIsBlocked(false);
    setBlockedMessage(null);
    setBlockedData(null);

    // Remove blocked status from storage
    localStorage.removeItem("knovista-blocked");
    localStorage.removeItem("knovista-blocked-data");
    // Remove old format for backwards compatibility
    localStorage.removeItem("knovista-blocked-message");
  };

  return (
    <BlockedUserContext.Provider
      value={{ isBlocked, blockedMessage, blockedData, blockUser, unblockUser }}
    >
      {children}
    </BlockedUserContext.Provider>
  );
};
