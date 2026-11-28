// Avisa la cantidad de mercancía que se va a sacar de una bodega , si es insuficiente (RF09).

import { useState } from "react";
import { api } from "../../services/api";
import useApi from "../../hooks/useApi";
import useUbicaciones from "../../hooks/useUbicaciones";
import { validarObligatorios } from "../../utils/validar";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Carga from "../../components/ui/Carga";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

const VACIO = { id_producto: "", origen: "", destino: "", cantidad: "" };

export default function SalidaMercancia() {
    const { datos, cargando, error } = useApi(() => api.get("/productos"));
    const ubicaciones = useUbicaciones();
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
        if (!nuevos.destino && form.destino === form.origen) {
            nuevos.destino = "El destino debe ser distinto del origen";
        }
        setErrores(nuevos);
        if (Object.keys(nuevos).length > 0) return;
        // "b-1" es la bodega 1 y "t-2" es la tienda 2
        const [tipo, id] = form.destino.split("-");
        const cuerpo = {
            id_producto: Number(form.id_producto),
            id_bodega_origen: Number(form.origen.split("-")[1]),
            cantidad: Number(form.cantidad),
        };
        if (tipo === "b") cuerpo.id_bodega_destino = Number(id);
        else cuerpo.id_tienda_destino = Number(id);
        try {
            await api.post("/movimientos/salida", cuerpo);
            setForm(VACIO);
            setMensaje("Salida registrada correctamente.");
        } catch (err) {
            setErrorApi(err.message);
        }
    }
    return (
        <Carga cargando={cargando} error={error}>
            <Card titulo="Registrar salida de mercancía">
                {mensaje && <Alert tipo="exito">{mensaje}</Alert>}
                {errorApi && <Alert tipo="error">{errorApi}</Alert>}
                <form onSubmit={guardar}>
                    <Select
                        etiqueta="Producto"
                        name="id_producto"
                        opciones={(datos ?? []).map((p) => ({
                            valor: p.id_producto,
                            texto: p.nombre,
                        }))}
                        value={form.id_producto}
                        error={errores.id_producto}
                        onChange={cambiar}
                    />
                    <Select
                        etiqueta="Bodega de origen"
                        name="origen"
                        opciones={ubicaciones.bodegas}
                        value={form.origen}
                        error={errores.origen}
                        onChange={cambiar}
                    />
                    <Select
                        etiqueta="Destino (tienda u otra bodega)"
                        name="destino"
                        opciones={ubicaciones.todas}
                        value={form.destino}
                        error={errores.destino}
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
                        <Button type="submit">Registrar salida</Button>
                    </div>
                </form>
            </Card>
        </Carga>
    );
}



