// MonedaContext.tsx
// Contexto global que maneja la moneda seleccionada en toda la app.
// Cuando el usuario cambia la moneda en Ajustes, todos los precios
// se convierten automáticamente sin tener que tocar cada pantalla.

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { obtenerTipoCambio } from "@/services/bccrService";

// Las tres monedas que soporta la app
type Moneda = "CRC" | "USD" | "EUR";

// Estructura de los datos que devuelve la API de tipo de cambio
type TipoCambio = {
  compra: string;
  venta: string;
  eurPorDolar: string;
  fecha: string;
};

// Lo que expone el contexto a todas las pantallas que lo usen
type MonedaContextType = {
  moneda: Moneda;                          // moneda activa
  setMoneda: (m: Moneda) => void;          // función para cambiarla
  simbolo: string;                         // ₡, $ o €
  convertir: (monto: number) => string;    // convierte y formatea cualquier monto
  tipoCambio: TipoCambio | null;           // datos crudos de la API
  tituloAPI: string;                       // nombre de la fuente del tipo de cambio
};

// Valores por defecto mientras carga (siempre colones)
const MonedaContext = createContext<MonedaContextType>({
  moneda: "CRC",
  setMoneda: () => {},
  simbolo: "₡",
  convertir: (m) => `₡${m}`,
  tipoCambio: null,
  tituloAPI: "Tipo de Cambio — Open Exchange Rates",
});

export function MonedaProvider({ children }: { children: ReactNode }) {
  const [moneda, setMonedaState] = useState<Moneda>("CRC");
  const [tipoCambio, setTipoCambio] = useState<TipoCambio | null>(null);

  useEffect(() => {
    // Al iniciar la app, recuperamos la moneda que el usuario tenía guardada
    AsyncStorage.getItem("moneda").then((val) => {
      if (val) setMonedaState(val as Moneda);
    });
    // Consultamos el tipo de cambio una sola vez al arrancar
    obtenerTipoCambio().then((data) => setTipoCambio(data));
  }, []);

  // Guarda la moneda seleccionada en AsyncStorage para que persista
  // aunque el usuario cierre y vuelva a abrir la app
  const setMoneda = async (m: Moneda) => {
    setMonedaState(m);
    await AsyncStorage.setItem("moneda", m);
  };

  const simbolo = moneda === "CRC" ? "₡" : moneda === "USD" ? "$" : "€";
  const tituloAPI = "Tipo de Cambio — Open Exchange Rates";

  // Convierte cualquier monto en colones a la moneda activa
  // y lo devuelve ya formateado con el símbolo correcto
  const convertir = (monto: number): string => {
    if (!tipoCambio || tipoCambio.venta === "N/D") {
      return `${simbolo}${monto.toLocaleString("es-CR")}`;
    }

    const tasaCRC = parseFloat(tipoCambio.venta);    // colones por dólar
    const tasaEUR = parseFloat(tipoCambio.eurPorDolar); // euros por dólar

    let resultado = monto;

    if (moneda === "USD") {
      resultado = monto / tasaCRC;
    } else if (moneda === "EUR") {
      // primero pasa a dólares, luego a euros
      const enDolares = monto / tasaCRC;
      resultado = enDolares * tasaEUR;
    }

    return `${simbolo}${resultado.toLocaleString("es-CR", { maximumFractionDigits: 2 })}`;
  };

  return (
    <MonedaContext.Provider value={{ moneda, setMoneda, simbolo, convertir, tipoCambio, tituloAPI }}>
      {children}
    </MonedaContext.Provider>
  );
}

// Hook para usar el contexto de moneda en cualquier pantalla
export const useMoneda = () => useContext(MonedaContext);