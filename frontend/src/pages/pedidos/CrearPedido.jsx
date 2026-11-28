import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import { validarObligatorios } from "../../utils/validar";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Select from "../../components/ui/Select";
import DetalleLineas from "../../components/common/DetalleLineas";

const VACIO = { id_proveedor: "", tipo_pedido: "" };

export default function CrearPedido() {
    const { datos, cargando, error } = useApi(async () => {
        const [productos, proveedores] = await Promise.all([
            api.get("/productos"),
            api.get("/proveedores"),
        ]);
        return { productos, proveedores };
    });
    const [form, setForm] = useState(VACIO);
    const [lineas, setLineas] = useState([]);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    const cambiar = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });
    async function crear() {
        setMensaje("");
        setErrorApi("");
        const nuevos = validarObligatorios(form, Object.keys(VACIO));
        if (lineas.length === 0) {
            nuevos.lineas = "Agrega al menos un producto al pedido.";
        }
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        try {
            const respuesta = await api.post("/pedidos/crear", {
                id_proveedor: Number(form.id_proveedor),
                tipo_pedido: form.tipo_pedido,
                lineas: lineas.map((l) => ({
                    id_producto: l.id,
                    cantidad: l.cantidad,
                })),
            });
            setForm(VACIO);
            setLineas([]);
            setMensaje("Pedido #" + respuesta.id + " creado con estado Pendiente.");
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Crear pedido">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                {errores.lineas && <Alert tipo="error">{errores.lineas}</Alert>}
                <Select
                    etiqueta="Proveedor"
                    name="id_proveedor"
                    opciones={(datos?.proveedores ?? []).map((p) => ({
                        valor: p.id_proveedor,
                        texto: p.nombre,
                    }))}
                    value={form.id_proveedor}
                    error={errores.id_proveedor}
                    onChange={cambiar}
                />
                <Select
                    etiqueta="Tipo de pedido"
                    name="tipo_pedido"
                    opciones={["Normal", "Urgente"]}
                    value={form.tipo_pedido}
                    error={errores.tipo_pedido}
                    onChange={cambiar}
                />
                <DetalleLineas
                    productos={datos?.productos ?? []}
                    lineas={lineas}
                    onChange={setLineas}
                />
                <div className="acciones">
                    <Button onClick={crear}>Crear pedido</Button>
                </div>
            </Card>
        </Carga>
    );
}
