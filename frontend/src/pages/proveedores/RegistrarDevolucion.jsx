// Pagina para registrar devolución de producto a un proveedor con su motivo.

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import { validarObligatorios } from "../../utils/validar";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

const VACIO = { id_proveedor: "", id_producto: "", cantidad: "", motivo: "" };

export default function RegistrarDevolucion() {
    const { datos, cargando, error } = useApi(async () => {
        const [productos, proveedores] = await Promise.all([
            api.get("/productos"),
            api.get("/proveedores"),
        ]);
        return { productos, proveedores };
    });
    const [form, setForm] = useState(VACIO);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState("");
    const [errorApi, setErrorApi] = useState("");
    const cambiar = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });
    async function guardar(e) {
        e.preventDefault();
        setMensaje("");
        setErrorApi("");
        const nuevos = validarObligatorios(form, Object.keys(VACIO));
        if (!nuevos.cantidad && Number(form.cantidad) <= 0) {
            nuevos.cantidad = "Debe ser mayor a 0";
        }
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        try {
            await api.post("/devoluciones", {
                id_proveedor: Number(form.id_proveedor),
                id_producto: Number(form.id_producto),
                cantidad: Number(form.cantidad),
                motivo: form.motivo,
            });
            setForm(VACIO);
            setMensaje("Devolución registrada correctamente.");
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Registrar devolución a proveedor">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <form onSubmit={guardar}>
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
                        etiqueta="Producto"
                        name="id_producto"
                        opciones={(datos?.productos ?? []).map((p) => ({
                            valor: p.id_producto,
                            texto: p.nombre,
                        }))}
                        value={form.id_producto}
                        error={errores.id_producto}
                        onChange={cambiar}
                    />
                    <Input
                        etiqueta="Cantidad"
                        type="number"
                        name="cantidad"
                        value={form.cantidad}
                        error={errores.cantidad}
                        onChange={cambiar}
                    />
                    <Input
                        etiqueta="Motivo de la devolución"
                        name="motivo"
                        value={form.motivo}
                        error={errores.motivo}
                        onChange={cambiar}
                    />
                    <div className="acciones">
                        <Button type="submit">Registrar devolución</Button>
                    </div>
                </form>
            </Card>
        </Carga>
    );
}


