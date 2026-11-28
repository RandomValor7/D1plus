// Pagina de productos agotados o con stock bajo.

import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Table from "../../components/ui/Table";
import ExportButton from "../../components/common/ExportButton";
import StockIndicator from "../../components/common/StockIndicator";

const COLUMNAS = [
    { clave: "codigo", titulo: "Código" },
    { clave: "nombre", titulo: "Producto" },
    { clave: "stock", titulo: "Stock" },
    { clave: "stock_minimo", titulo: "Stock mínimo" },
    {
        clave: "estado",
        titulo: "Estado",
        render: (p) => <StockIndicator stock={p.stock} minimo={p.stock_minimo} />,
    },
];

export default function ReporteAgotados() {
    const { datos, cargando, error } = useApi(async () => {
        const [agotados, porAgotarse] = await Promise.all([
            api.get("/reportes/agotados"),
            api.get("/reportes/por-agotarse"),
        ]);
        return { agotados, porAgotarse };
    });
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Productos agotados">
                <ExportButton
                    ruta="/reportes/agotados"
                    nombre="productos-agotados"
                />
                <Table
                    columnas={COLUMNAS}
                    filas={datos?.agotados.filas ?? []}
                    vacio="No hay productos agotados."
                />
            </Card>
            <Card titulo="Productos próximos a agotarse">
                <ExportButton
                    ruta="/reportes/por-agotarse"
                    nombre="productos-por-agotarse"
                />
                <Table
                    columnas={COLUMNAS}
                    filas={datos?.porAgotarse.filas ?? []}
                    vacio="Ningún producto está cerca del mínimo."
                />
            </Card>
        </Carga>
    );
}



