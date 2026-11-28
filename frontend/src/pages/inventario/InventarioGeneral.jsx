// Aqui se consulta con búsqueda y filtro por tienda o bodega (RF06 y RF07).

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import useUbicaciones from "../../hooks/useUbicaciones";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import SearchFilter from "../../components/ui/SearchFilter";
import Select from "../../components/ui/Select";
import Table from "../../components/ui/Table";
import StockIndicator from "../../components/common/StockIndicator";

export default function InventarioGeneral() {
    const [busqueda, setBusqueda] = useState("");
    const [ubicacion, setUbicacion] = useState("");
    const ubicaciones = useUbicaciones();
    // "b-1" es la bodega 1 y "t-2" es la tienda 2
    const { datos, cargando, error } = useApi(() => {
        const [tipo, id] = ubicacion.split("-");
        const filtros = new URLSearchParams();
        if (busqueda) filtros.set("buscar", busqueda);
        if (tipo === "b") filtros.set("id_bodega", id);
        if (tipo === "t") filtros.set("id_tienda", id);
        return api.get("/inventarios/detalle?" + filtros);
    }, [busqueda, ubicacion]);
    const columnas = [
        { clave: "codigo", titulo: "Código" },
        { clave: "producto", titulo: "Producto" },
        { clave: "ubicacion", titulo: "Ubicación" },
        { clave: "cantidad", titulo: "Cantidad" },
        { clave: "minimo", titulo: "Mínimo" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (i) => (
                <StockIndicator stock={i.cantidad} minimo={i.minimo} />
            ),
        },
    ];
    return (
        <Card titulo="Inventario general">
            <SearchFilter
                valor={busqueda}
                onChange={setBusqueda}
                placeholder="Buscar producto..."
            >
                <Select
                    etiqueta="Tienda o bodega"
                    textoVacio="Todas"
                    opciones={ubicaciones.todas}
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                />
            </SearchFilter>
            <Carga cargando={cargando && !datos} error={error}>
                <Table columnas={columnas} filas={datos ?? []} />
            </Carga>
        </Card>
    );
}

