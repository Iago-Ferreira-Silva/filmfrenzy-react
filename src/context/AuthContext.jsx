import { createContext, useState } from "react";

const AuthContext = createContext();

const readJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const normalizeEmail = (email) => email.trim().toLowerCase();

const hashPassword = async (password) => {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readJson("user", null));
  const [favorites, setFavorites] = useState(() => {
    const storedUser = readJson("user", null);
    return storedUser
      ? readJson(`favorites_${storedUser.email}`, [])
      : [];
  });

  const getUsers = () => {
    const users = readJson("users", []);
    return Array.isArray(users) ? users : [];
  };

  const saveUsers = (users) => {
    localStorage.setItem("users", JSON.stringify(users));
  };

  const register = async (email, password) => {
    const normalizedEmail = normalizeEmail(email);
    const users = getUsers();

    const userExists = users.find((u) => u.email === normalizedEmail);
    if (userExists) {
      throw new Error("Usuário já cadastrado");
    }

    const passwordHash = await hashPassword(password);
    const newUser = { email: normalizedEmail, passwordHash };
    users.push(newUser);
    saveUsers(users);

    const nextUser = { email: normalizedEmail };
    setUser(nextUser);
    setFavorites([]);
    localStorage.setItem("user", JSON.stringify(nextUser));
  };

  const login = async (email, password) => {
    const normalizedEmail = normalizeEmail(email);
    const users = getUsers();
    const passwordHash = await hashPassword(password);

    const validUser = users.find(
      (u) =>
        u.email === normalizedEmail &&
        (u.passwordHash === passwordHash || u.password === password)
    );

    if (!validUser) {
      throw new Error("Email ou senha inválidos");
    }

    if (validUser.password !== undefined) {
      validUser.passwordHash = passwordHash;
      delete validUser.password;
      saveUsers(users);
    }

    const nextUser = { email: normalizedEmail };
    setUser(nextUser);
    setFavorites(readJson(`favorites_${normalizedEmail}`, []));
    localStorage.setItem("user", JSON.stringify(nextUser));
  };

  const logout = () => {
    setUser(null);
    setFavorites([]);
    localStorage.removeItem("user");
  };

  const getFavoritesKey = (email) => `favorites_${email}`;

  const getFavorites = () => {
    if (!user) return [];
    return favorites;
  };

  const toggleFavorite = (movie) => {
    if (!user) return;

    const key = getFavoritesKey(user.email);
    const exists = favorites.some((fav) => fav.id === movie.id);

    let updatedFavorites;

    if (exists) {
      updatedFavorites = favorites.filter(
        (fav) => fav.id !== movie.id
      );
    } else {
      updatedFavorites = [
        ...favorites,
        {
          id: movie.id,
          title: movie.title,
          poster_path: movie.poster_path,
          vote_average: movie.vote_average,
        },
      ];
    }

    setFavorites(updatedFavorites);
    localStorage.setItem(key, JSON.stringify(updatedFavorites));
  };

  const isFavorite = (movieId) => {
    if (!user) return false;
    return getFavorites().some((fav) => fav.id === movieId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        getFavorites,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;