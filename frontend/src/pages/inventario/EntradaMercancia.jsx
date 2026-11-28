// Aqui se registra la entrada de mercancía a una bodega (RF08).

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

const VACIO = { id_producto: "", id_bodega: "", cantidad: "" };

export default function EntradaMercancia() {
    const { datos, cargando, error } = useApi(async () => {
        const [productos, bodegas] = await Promise.all([
            api.get("/productos"),
            api.get("/bodegas"),
        ]);
        return { productos, bodegas };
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
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        try {
            await api.post("/movimientos/entrada", {
                id_producto: Number(form.id_producto),
                id_bodega: Number(form.id_bodega),
                cantidad: Number(form.cantidad),
            });
            setForm(VACIO);
            setMensaje("Entrada registrada correctamente.");
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Registrar entrada de mercancía">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <form onSubmit={guardar}>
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
                    <Select
                        etiqueta="Bodega"
                        name="id_bodega"
                        opciones={(datos?.bodegas ?? []).map((b) => ({
                            valor: b.id_bodega,
                            texto: b.nombre,
                        }))}
                        value={form.id_bodega}
                        error={errores.id_bodega}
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
                    <div className="acciones">
                        <Button type="submit">Registrar entrada</Button>
                    </div>
                </form>
            </Card>
        </Carga>
    );
}

