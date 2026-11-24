import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  authService,
  type LoginRequest,
  type LoginResponse,
} from "../services/authService";

interface AuthContextType {
  user: LoginResponse | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<LoginResponse | null>(() =>
    authService.getCurrentUser()
  );

  const [loading] = useState(false);

  const login = async (credentials: LoginRequest): Promise<void> => {
    const authenticatedUser = await authService.login(credentials);
    setUser(authenticatedUser);
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && authService.isAuthenticated(),
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return context;
}