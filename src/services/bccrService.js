// bccrService.js
// Consulta el tipo de cambio del dólar y el euro en tiempo real.
// Usa la API gratuita de Open Exchange Rates (https://open.er-api.com).
// Se llama desde el módulo de Reportes y desde el contexto de Moneda.

export async function obtenerTipoCambio() {
  try {
    // Pedimos los tipos de cambio con base en el dólar americano
    const res = await fetch("https://open.er-api.com/v6/latest/USD");
    const data = await res.json();

    if (data.result !== "success") throw new Error("Error API");

    const crcPorDolar = data.rates["CRC"]; // cuántos colones vale 1 dólar
    const eurPorDolar = data.rates["EUR"]; // cuántos euros vale 1 dólar
    const hoy = new Date().toLocaleDateString("es-CR");

    return {
      compra: (crcPorDolar - 5).toFixed(2),  
      venta: crcPorDolar.toFixed(2),          // precio de venta (tasa directa de la API)
      eurPorDolar: eurPorDolar.toFixed(4),    // tasa euro/dólar para conversiones
      fecha: hoy,
    };
  } catch (error) {
    // Si la API falla, devolvemos N/D para que la app no se rompa
    console.error("Error tipo de cambio:", error);
    return { compra: "N/D", venta: "N/D", eurPorDolar: "N/D", fecha: "—" };
  }
}