// Pagina de Reporte de inventario por ubicación con su estado de stock.

import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Table from "../../components/ui/Table";
import ExportButton from "../../components/common/ExportButton";
import StockIndicator from "../../components/common/StockIndicator";

export default function ReporteInventario() {
    const { datos, cargando, error } = useApi(() =>
        api.get("/reportes/inventario")
    );
    const columnas = [
        { clave: "codigo", titulo: "Código" },
        { clave: "producto", titulo: "Producto" },
        { clave: "ubicacion", titulo: "Ubicación" },
        { clave: "cantidad", titulo: "Cantidad" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (i) => (
                <StockIndicator stock={i.cantidad} minimo={i.minimo} />
            ),
        },
    ];
    return (
        <Card titulo="Reporte de inventario">
            <ExportButton
                ruta="/reportes/inventario"
                nombre="reporte-de-inventario"
            />
            <Carga cargando={cargando} error={error}>
                <Table columnas={columnas} filas={datos?.filas ?? []} />
            </Carga>
        </Card>
    );
}

