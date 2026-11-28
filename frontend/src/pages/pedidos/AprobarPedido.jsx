import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import StatusBadge from "../../components/ui/StatusBadge";
import Table from "../../components/ui/Table";

export default function AprobarPedido() {
    const { datos, cargando, error, recargar } = useApi(() =>
        api.get("/pedidos")
    );
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    // accion: "aprobar" o "rechazar"
    async function resolver(id, accion) {
        setMensaje("");
        setErrorApi("");
        try {
            const respuesta = await api.patch("/pedidos/" + id + "/" + accion);
            setMensaje("Pedido #" + id + ": " + respuesta.mensaje);
            recargar();
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    const pendientes = (datos ?? []).filter((p) => p.estado === "Pendiente");
    const columnas = [
        { clave: "id_pedido", titulo: "N.º" },
        { clave: "fecha_pedido", titulo: "Fecha" },
        { clave: "proveedor", titulo: "Proveedor" },
        { clave: "tipo_pedido", titulo: "Tipo" },
        {
            clave: "estado",
            titulo: "Estado",
            render: (p) => <StatusBadge estado={p.estado} />,
        },
        {
            clave: "accion",
            titulo: "",
            render: (p) => (
                <div className="acciones">
                    <Button onClick={() => resolver(p.id_pedido, "aprobar")}>
                        Aprobar
                    </Button>
                    <Button
                        variante="peligro"
                        onClick={() => resolver(p.id_pedido, "rechazar")}
                    >
                        Rechazar
                    </Button>
                </div>
            ),
        },
    ];
    return (
        <Card titulo="Pedidos pendientes de aprobación">
            {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
            {errorApi && <Alert tipo="error">{errorApi}</Alert>}
            <Carga cargando={cargando} error={error}>
                <Table
                    columnas={columnas}
                    filas={pendientes}
                    vacio="No hay pedidos pendientes."
                />
            </Carga>
        </Card>
    );
}
