import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";

export default function DespacharPedido() {
    const { datos, cargando, error, recargar } = useApi(() =>
        api.get("/pedidos")
    );
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    async function despachar(id) {
        setMensaje("");
        setErrorApi("");
        try {
            await api.patch("/pedidos/" + id + "/despachar");
            setMensaje("Pedido #" + id + " despachado.");
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    const aprobados = (datos ?? []).filter((p) => p.estado === "Aprobado");
    const columnas = [
        { clave: "id_pedido", titulo: "N.º" },
        { clave: "fecha_pedido", titulo: "Fecha" },
        { clave: "proveedor", titulo: "Proveedor" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (p) => <StatusBadge estado={p.estado} />,
        },
        {
            clave: "accion",
            titulo: "",
            render: (p) => (
                <Button onClick={() => despachar(p.id_pedido)}>Despachar</Button>
            ),
        },
    ];
    return (
        <Card titulo="Pedidos aprobados por despachar">
            {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
            {errorApi && <Alert tipo="error">{errorApi}</Alert>}
            <Carga cargando={cargando} error={error}>
                <Table
                    columnas={columnas}
                    filas={aprobados}
                    vacio="No hay pedidos aprobados por despachar."
                />
            </Carga>
        </Card>
    );
}


