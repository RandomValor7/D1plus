// Estos son los botones de exportar a PDF y Excel (RF30). Aquí solo es simulado, no se hace la exportación real.

import { useState } from "react";
import { descargar } from "../../services/api";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

// ruta: el reporte con sus filtros, ej: "/reportes/ventas?periodo=diario"
export default function ExportButton({ ruta, nombre }) {
    const [error, setError] = useState("");
    async function exportar(formato, extension) {
        setError("");
        const union = ruta.includes("?") ? "&" : "?";
        try {
            await descargar(
                ruta + union + "formato=" + formato,
                nombre + "." + extension
            );
        } catch (e) {
            setError(e.message);
        }
    }
    return (
        <div>
            <div className="acciones">
                <Button
                    ariante="secundario"
                    onClick={() => exportar("pdf", "pdf")}
                >
                    Exportar PDF
                </Button>
                <Button
                    variante="secundario"
                    onClick={() => exportar("excel", "xlsx")}
                >
                    Exportar Excel
                </Button>
            </div>
            {error && <Alert tipo="error">{error}</Alert>}
        </div>
    );
}

