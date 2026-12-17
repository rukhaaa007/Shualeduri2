import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import VehicleModal from './components/VehicleModal';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import VehicleDetails from './pages/VehicleDetails';
import Compare from './pages/Compare';
import VinDecoder from './pages/VinDecoder';
import Calculator from './pages/Calculator';
import Safety from './pages/Safety';
import ElectricVehicles from './pages/ElectricVehicles';
import Statistics from './pages/Statistics';
import Favorites from './pages/Favorites';
import About from './pages/About';
import NotFound from './pages/NotFound';
import {
  STORAGE_KEYS,
  getInitialTheme,
  loadCompared,
  loadFavorites,
  saveTheme,
  setStoredJson,
} from './utils/storage';

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [comparedVehicles, setComparedVehicles] = useState(loadCompared);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [sessionVehicles, setSessionVehicles] = useState([]);
  const [toastMessage, setToastMessage] = useState('');

  // Dark / Light Mode-ის ასახვა DOM-სა და LocalStorage-ში
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // რჩეულების შენახვა LocalStorage-ში
  useEffect(() => {
    setStoredJson(STORAGE_KEYS.FAVORITES, favorites);
  }, [favorites]);

  // შედარების სიის შენახვა LocalStorage-ში
  useEffect(() => {
    setStoredJson(STORAGE_KEYS.COMPARED, comparedVehicles);
  }, [comparedVehicles]);

  // დროებითი შეტყობინების (Toast) ავტომატური დამალვა
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleFavorite = (vehicle) => {
    if (!vehicle?.id) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === vehicle.id);
      if (exists) {
        return prev.filter((item) => item.id !== vehicle.id);
      }
      return [vehicle, ...prev];
    });
  };

  const handleClearAllFavorites = () => {
    setFavorites([]);
  };

  const handleToggleCompare = (vehicle) => {
    if (!vehicle?.id) return;
    setComparedVehicles((prev) => {
      const exists = prev.some((item) => item.id === vehicle.id);
      if (exists) {
        return prev.filter((item) => item.id !== vehicle.id);
      }
      if (prev.length >= 3) {
        setToastMessage('შედარებაში შესაძლებელია მაქსიმუმ 3 ავტომობილის დამატება.');
        return prev;
      }
      return [...prev, vehicle];
    });
  };

  const handleAddCompareVehicle = (vehicle) => {
    if (!vehicle?.id) return;
    setComparedVehicles((prev) => {
      if (prev.some((item) => item.id === vehicle.id)) {
        setToastMessage('ეს ავტომობილი უკვე დამატებულია შედარებაში.');
        return prev;
      }
      if (prev.length >= 3) {
        setToastMessage('შედარებაში შესაძლებელია მაქსიმუმ 3 ავტომობილის დამატება.');
        return prev;
      }
      return [...prev, vehicle];
    });
  };

  const handleRemoveCompared = (vehicleId) => {
    setComparedVehicles((prev) => prev.filter((item) => item.id !== vehicleId));
  };

  const handleClearComparison = () => {
    setComparedVehicles([]);
  };

  const handleVehiclesLoaded = useCallback((loadedList) => {
    if (!Array.isArray(loadedList) || loadedList.length === 0) return;
    setSessionVehicles((prev) => {
      const map = new Map(prev.map((v) => [v.id, v]));
      for (const item of loadedList) {
        if (item?.id) map.set(item.id, item);
      }
      return Array.from(map.values()).slice(-60);
    });
  }, []);

  const favoriteIds = new Set(favorites.map((v) => v.id));
  const comparedIds = new Set(comparedVehicles.map((v) => v.id));

  // კალკულატორისთვის ხელმისაწვდომი ავტომობილების გაერთიანებული სია
  const savedVehiclesMap = new Map();
  for (const v of [...favorites, ...comparedVehicles, ...sessionVehicles]) {
    if (v?.id) savedVehiclesMap.set(v.id, v);
  }
  const savedVehicles = Array.from(savedVehiclesMap.values());

  const isDark = theme === 'dark';

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#0B0D10] text-[#111827] dark:text-[#F8FAFC] transition-colors">
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          favoritesCount={favorites.length}
          comparedCount={comparedVehicles.length}
        />

        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border border-[#2563EB]/40 bg-[#14171C] text-white text-xs font-medium shadow-xl"
          >
            {toastMessage}
          </div>
        )}

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  favoriteIds={favoriteIds}
                  comparedIds={comparedIds}
                  onToggleFavorite={handleToggleFavorite}
                  onCompare={handleToggleCompare}
                  onOpenDetails={setSelectedVehicle}
                  onVehiclesLoaded={handleVehiclesLoaded}
                />
              }
            />
            <Route
              path="/catalog"
              element={
                <Catalog
                  favoriteIds={favoriteIds}
                  comparedIds={comparedIds}
                  onToggleFavorite={handleToggleFavorite}
                  onCompare={handleToggleCompare}
                  onOpenDetails={setSelectedVehicle}
                  onVehiclesLoaded={handleVehiclesLoaded}
                />
              }
            />
            <Route
              path="/vehicles/:id"
              element={
                <VehicleDetails
                  favoriteIds={favoriteIds}
                  comparedIds={comparedIds}
                  onToggleFavorite={handleToggleFavorite}
                  onCompare={handleToggleCompare}
                  isDark={isDark}
                />
              }
            />
            <Route
              path="/compare"
              element={
                <Compare
                  comparedVehicles={comparedVehicles}
                  onAddVehicle={handleAddCompareVehicle}
                  onRemoveVehicle={handleRemoveCompared}
                  onClearComparison={handleClearComparison}
                  isDark={isDark}
                />
              }
            />
            <Route path="/vin-decoder" element={<VinDecoder />} />
            <Route
              path="/calculator"
              element={<Calculator savedVehicles={savedVehicles} isDark={isDark} />}
            />
            <Route path="/safety" element={<Safety isDark={isDark} />} />
            <Route
              path="/ev"
              element={
                <ElectricVehicles
                  onOpenDetails={setSelectedVehicle}
                  onCompare={handleToggleCompare}
                  comparedIds={comparedIds}
                  onVehiclesLoaded={handleVehiclesLoaded}
                />
              }
            />
            <Route
              path="/statistics"
              element={<Statistics sessionVehicles={savedVehicles} isDark={isDark} />}
            />
            <Route
              path="/favorites"
              element={
                <Favorites
                  favorites={favorites}
                  favoriteIds={favoriteIds}
                  comparedIds={comparedIds}
                  onToggleFavorite={handleToggleFavorite}
                  onCompare={handleToggleCompare}
                  onOpenDetails={setSelectedVehicle}
                  onClearAllFavorites={handleClearAllFavorites}
                />
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />

        <VehicleModal
          vehicle={selectedVehicle}
          onClose={() => setSelectedVehicle(null)}
          isDark={isDark}
        />
      </div>
    </BrowserRouter>
  );
}
