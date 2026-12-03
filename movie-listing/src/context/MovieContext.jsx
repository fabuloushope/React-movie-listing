import { createContext, useContext, useEffect, useState } from "react";

const MovieContext = createContext(null);
const STORAGE_KEY = "favorites";

// The context hook is intentionally exported alongside its provider.
// eslint-disable-next-line react-refresh/only-export-components
export const useMovieContext = () => {
    const context = useContext(MovieContext);
    if (!context) {
        throw new Error("useMovieContext must be used within a MovieProvider");
    }
    return context;
};

export const MovieProvider = ({ children }) => {
    const [favorites, setFavorites] = useState(() => {
        if (typeof window === "undefined") return [];

        try {
            const storedFavorites = window.localStorage.getItem(STORAGE_KEY);
            if (!storedFavorites) return [];

            const parsedFavorites = JSON.parse(storedFavorites);
            return Array.isArray(parsedFavorites) ? parsedFavorites : [];
        } catch (error) {
            console.error("Failed to load favorites from local storage:", error);
            return [];
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
        } catch (error) {
            console.error("Failed to save favorites to local storage:", error);
        }
    }, [favorites]);

    const addToFavorites = (movie) => {
        setFavorites((currentFavorites) =>
            currentFavorites.some((favorite) => favorite.id === movie.id)
                ? currentFavorites
                : [...currentFavorites, movie],
        );
    };

    const removeFromFavorites = (movieId) => {
        setFavorites((currentFavorites) =>
            currentFavorites.filter((movie) => movie.id !== movieId),
        );
    };

    const isFavorite = (movieId) =>
        favorites.some((movie) => movie.id === movieId);

    const toggleFavorite = (movie) => {
        setFavorites((currentFavorites) =>
            currentFavorites.some((favorite) => favorite.id === movie.id)
                ? currentFavorites.filter((favorite) => favorite.id !== movie.id)
                : [...currentFavorites, movie],
        );
    };

    return (
        <MovieContext.Provider
            value={{
                favorites,
                addToFavorites,
                removeFromFavorites,
                isFavorite,
                toggleFavorite,
            }}
        >
            {children}
        </MovieContext.Provider>
    );
};
