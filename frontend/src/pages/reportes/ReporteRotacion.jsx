// Pagina de rotacion de productos, como alta, media, baja.

import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";
import ExportButton from "../../components/common/ExportButton";

export default function ReporteRotacion() {
    const { datos, cargando, error } = useApi(() =>
        api.get("/reportes/rotacion")
    );
    const columnas = [
        { clave: "nombre", titulo: "Producto" },
        { clave: "vendidas", titulo: "Unidades vendidas" },
        {
            clave: "nivel",
            titulo: "Rotación",
            render: (r) => <StatusBadge estado={r.nivel} />,
        },
    ];
    return (
        <Card titulo={"Rotación de productos (" + (datos?.dias ?? 30) + " días)"}>
            <ExportButton
                ruta="/reportes/rotacion"
                nombre="rotacion-de-productos"
            />
            <Carga cargando={cargando} error={error}>
                <Table columnas={columnas} filas={datos?.filas ?? []} />
            </Carga>
        </Card>
    );
}




