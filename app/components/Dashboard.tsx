"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import styles from "../css/Dashboard.module.css";

/* Este archivo reúne los tipos, iconos y piezas compartidas (tabla, formulario,
   modales, paginación) además de la vista "Equipos". */

/* ---------- tipos.ts ---------- */
/* Tipos, constantes y utilidades compartidas (según el script de la base de datos) */
export const ESTADOS = ["DISPONIBLE", "EN_USO", "INACTIVO"] as const;
export type Estado = (typeof ESTADOS)[number];

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  DISPONIBLE: "Disponible",
  EN_USO: "En uso",
  INACTIVO: "Inactivo",
};

export interface Categoria {
  id_categoria: number;
  nombre: string;
  descripcion: string | null;
}

export interface Equipo {
  id_equipo: number;
  codigo: string;
  nombre: string;
  marca: string | null;
  serial: string | null;
  ubicacion: string | null;
  estado: Estado;
  id_categoria: number;
}

// id_usuario_registro NO se envía: el servicio lo toma de la sesión.
export type EquipoInput = Omit<Equipo, "id_equipo">;
export type CategoriaInput = Omit<Categoria, "id_categoria">;

export interface Filtros {
  estado: string; // "" = todos
  categoria: number; // 0 = todas
  ubicacion: string; // "" = todas
}

export const SIN_FILTROS: Filtros = { estado: "", categoria: 0, ubicacion: "" };

export const codigoCategoria = (id: number) => `CAT-${String(id).padStart(3, "0")}`;

export function valoresUnicos(lista: (string | null)[]): string[] {
  return [...new Set(lista.map((v) => (v ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

export function filtrarEquipos(equipos: Equipo[], busqueda: string, f: Filtros): Equipo[] {
  const q = busqueda.trim().toLowerCase();
  return equipos.filter((e) => {
    if (f.estado && e.estado !== f.estado) return false;
    if (f.categoria && e.id_categoria !== f.categoria) return false;
    if (f.ubicacion && e.ubicacion !== f.ubicacion) return false;
    if (!q) return true;
    return [e.codigo, e.nombre, e.marca, e.serial, e.ubicacion].some((v) => (v ?? "").toLowerCase().includes(q));
  });
}

/* ---------- Icons.tsx ---------- */
const base = {
  viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8,
  strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
} as const;

type P = { className?: string };
const crear = (hijos: ReactNode) =>
  function Icono({ className }: P) {
    return <svg {...base} className={className}>{hijos}</svg>;
  };

export const IconGrid = crear(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>);
export const IconMonitor = crear(<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>);
export const IconList = crear(<><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>);
export const IconCheck = crear(<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>);
export const IconUsers = crear(<><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3 3-5 6-5s6 2 6 5" /><circle cx="17" cy="9" r="2.5" /><path d="M17 14.5c2.5 0 4 1.7 4 4" /></>);
export const IconAlert = crear(<><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></>);
export const IconEye = crear(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>);
export const IconPencil = crear(<><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>);
export const IconTrash = crear(<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />);
export const IconSearch = crear(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>);
export const IconFilter = crear(<path d="M3 5h18l-7 8v6l-4-2v-4z" />);
export const IconPin = crear(<><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>);
export const IconBell = crear(<><path d="M6 17v-6a6 6 0 1 1 12 0v6l2 2H4z" /><path d="M10 21h4" /></>);
export const IconPlus = crear(<path d="M12 5v14M5 12h14" />);
export const IconChevronAbajo = crear(<path d="m6 9 6 6 6-6" />);
export const IconChevronIzq = crear(<path d="m15 6-6 6 6 6" />);
export const IconChevronDer = crear(<path d="m9 6 6 6-6 6" />);
export const IconFlecha = crear(<path d="M5 12h14M13 6l6 6-6 6" />);
export const IconFolder = crear(<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />);
export const IconLaptop = crear(<><rect x="5" y="5" width="14" height="10" rx="1.5" /><path d="M2 19h20" /></>);
export const IconPrinter = crear(<><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><rect x="7" y="14" width="10" height="7" rx="1" /></>);
export const IconWifi = crear(<><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19.5" r=".8" /></>);
export const IconHeadset = crear(<><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>);
export const IconCaja = crear(<><path d="M12 3 3 7.5v9L12 21l9-4.5v-9z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></>);
export const IconSave = crear(<><path d="M5 3h11l3 3v15H5z" /><path d="M8 3v5h7V3M8 21v-7h8v7" /></>);
export const IconRefresh = crear(<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5" />);
export const IconDatabase = crear(<><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></>);

/* Icono según el nombre de la categoría */
export function IconoCategoria({ nombre, className }: { nombre: string; className?: string }) {
  const n = nombre.toLowerCase();
  if (n.includes("comput") || n.includes("port")) return <IconLaptop className={className} />;
  if (n.includes("monitor") || n.includes("pantalla")) return <IconMonitor className={className} />;
  if (n.includes("impres")) return <IconPrinter className={className} />;
  if (n.includes("red") || n.includes("wifi")) return <IconWifi className={className} />;
  if (n.includes("perif")) return <IconHeadset className={className} />;
  return <IconCaja className={className} />;
}

/* ---------- EstadoPill.tsx ---------- */
const CLASE: Record<Estado, string> = {
  DISPONIBLE: styles.disponible,
  EN_USO: styles.enUso,
  INACTIVO: styles.inactivo,
};

export function EstadoPill({ estado }: { estado: Estado }) {
  return <span className={`${styles.estado} ${CLASE[estado]}`}>{ETIQUETA_ESTADO[estado]}</span>;
}

/* ---------- TarjetaDato.tsx ---------- */
const TONOS = { azul: styles.tonoAzul, verde: styles.tonoVerde, violeta: styles.tonoVioleta, rojo: styles.tonoRojo };
export type Tono = keyof typeof TONOS;

/* Series REALES para las mini gráficas de las tarjetas */
// Equipos de cada categoría (opcionalmente de un solo estado).
export const serieCategorias = (equipos: Equipo[], categorias: Categoria[], estado?: Estado) =>
  categorias.map((c) => equipos.filter((e) => e.id_categoria === c.id_categoria && (!estado || e.estado === estado)).length);
// Equipos de una categoría por estado: [disponibles, en uso, inactivos].
export const serieEstados = (equipos: Equipo[], idCategoria: number) =>
  ESTADOS.map((s) => equipos.filter((e) => e.id_categoria === idCategoria && e.estado === s).length);

function trazar(serie: number[]) {
  const max = Math.max(...serie, 1);
  const paso = 100 / (serie.length - 1);
  return serie.map((v, i) => `${i ? "L" : "M"}${(i * paso).toFixed(1)} ${(36 - (v / max) * 30).toFixed(1)}`).join(" ");
}

interface PropsD {
  icono: ReactNode;
  tono: Tono;
  valor: number;
  etiqueta: string;
  serie?: number[];
  titulo?: string;
  onClick?: () => void;
}

export function TarjetaDato({ icono, tono, valor, etiqueta, serie, titulo, onClick }: PropsD) {
  const d = serie && serie.length > 1 ? trazar(serie) : null;
  const contenido = (
    <>
      <span className={styles.iconoDato}>{icono}</span>
      <span className={styles.textoDato}>
        <strong>{valor}</strong>
        <span>{etiqueta}</span>
      </span>
      {d && (
        <svg className={styles.spark} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <path d={`${d} V40 H0 Z`} fill="currentColor" opacity="0.12" />
          <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </>
  );
  const clase = `${styles.tarjetaDato} ${TONOS[tono]}`;
  return onClick ? <button className={clase} title={titulo} onClick={onClick}>{contenido}</button> : <div className={clase} title={titulo}>{contenido}</div>;
}

/* ---------- Paginacion.tsx ---------- */
/* La página vuelve a 1 cuando cambia la "firma" (búsqueda + filtros). */
export function usePagina(firma: string): [number, (n: number) => void] {
  const [estado, setEstado] = useState({ n: 1, f: firma });
  return [estado.f === firma ? estado.n : 1, (n) => setEstado({ n, f: firma })];
}

interface PropsP {
  pagina: number;
  total: number;
  porPagina: number;
  unidad: string;
  onCambiar: (n: number) => void;
}

export function Paginacion({ pagina, total, porPagina, unidad, onCambiar }: PropsP) {
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const pag = Math.min(pagina, paginas);
  const desde = total === 0 ? 0 : (pag - 1) * porPagina + 1;
  const hasta = Math.min(pag * porPagina, total);
  const ini = Math.max(1, Math.min(pag - 2, paginas - 4));
  const fin = Math.min(paginas, ini + 4);
  const numeros = Array.from({ length: fin - ini + 1 }, (_, i) => ini + i);

  return (
    <div className={styles.pie}>
      <span>Mostrando {desde} - {hasta} de {total} {unidad}</span>
      <nav className={styles.pags} aria-label="Paginación">
        <button className={styles.pag} disabled={pag === 1} onClick={() => onCambiar(pag - 1)} aria-label="Página anterior"><IconChevronIzq /></button>
        {numeros.map((n) => (
          <button key={n} className={`${styles.pag} ${n === pag ? styles.pagActiva : ""}`} aria-current={n === pag ? "page" : undefined} onClick={() => onCambiar(n)}>{n}</button>
        ))}
        <button className={styles.pag} disabled={pag === paginas} onClick={() => onCambiar(pag + 1)} aria-label="Página siguiente"><IconChevronDer /></button>
      </nav>
    </div>
  );
}

/* ---------- Banner.tsx ---------- */
interface PropsB {
  titulo: string;
  subtitulo: string;
  icono?: ReactNode;
  accion?: { texto: string; onClick: () => void };
  ilustracion?: ReactNode;
  grande?: boolean;
}

export function Banner({ titulo, subtitulo, icono, accion, ilustracion, grande }: PropsB) {
  return (
    <div className={`${styles.banner} ${grande ? styles.bannerGrande : ""}`}>
      <div className={styles.bannerTexto}>
        <div className={styles.bannerTitulo}>
          {icono && <span className={styles.bannerIcono}>{icono}</span>}
          <h1>{titulo}</h1>
        </div>
        <p>{subtitulo}</p>
      </div>
      {ilustracion && <div className={styles.ilustracion} aria-hidden="true">{ilustracion}</div>}
      {accion && (
        <button className={styles.primario} onClick={accion.onClick}>
          <IconPlus />{accion.texto}
        </button>
      )}
    </div>
  );
}

export function IlusLaptop() {
  return (
    <svg viewBox="0 0 240 140">
      <circle cx="58" cy="52" r="34" fill="#c9dcff" /><circle cx="205" cy="34" r="14" fill="#c9dcff" /><circle cx="30" cy="30" r="8" fill="#bcd3ff" />
      <g transform="rotate(-8 130 70)">
        <rect x="80" y="18" width="110" height="74" rx="6" fill="#0d4fd6" />
        <rect x="87" y="25" width="96" height="60" rx="3" fill="#2f7bff" />
        <path d="M60 98h150l-14 12H74z" fill="#1d63ea" />
      </g>
    </svg>
  );
}

export function IlusCarpeta() {
  return (
    <svg viewBox="0 0 240 140">
      <circle cx="205" cy="40" r="16" fill="#c9dcff" /><circle cx="40" cy="40" r="10" fill="#c9dcff" />
      <rect x="120" y="22" width="70" height="86" rx="6" fill="#e9f0ff" transform="rotate(8 155 65)" />
      <rect x="100" y="30" width="70" height="86" rx="6" fill="#f6f9ff" transform="rotate(-4 135 73)" />
      <path d="M60 52a8 8 0 0 1 8-8h30l10 12h62a8 8 0 0 1 8 8v52a8 8 0 0 1-8 8H68a8 8 0 0 1-8-8z" fill="#1d63ea" />
      <path d="M60 70h118v42a8 8 0 0 1-8 8H68a8 8 0 0 1-8-8z" fill="#2f7bff" />
    </svg>
  );
}

/* ---------- Modal.tsx ---------- */
interface PropsM {
  titulo: string;
  chico?: boolean;
  alerta?: boolean;
  onCerrar: () => void;
  children: ReactNode;
}

export function Modal({ titulo, chico, alerta, onCerrar, children }: PropsM) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onCerrar]);

  return (
    <div className={styles.fondoModal} onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className={`${styles.modal} ${chico ? styles.modalChico : ""}`} role={alerta ? "alertdialog" : "dialog"} aria-modal="true" aria-label={titulo}>
        <h2>{titulo}</h2>
        {children}
      </div>
    </div>
  );
}


/* ---------- Selector (select normal) ---------- */
export interface Opcion { value: string | number; label: string }

export function Selector({ valor, opciones, onCambiar, etiqueta, icono }: {
  valor: string | number;
  opciones: Opcion[];
  onCambiar: (v: string | number) => void;
  etiqueta: string;
  icono?: ReactNode;
}) {
  const select = (
    <select value={String(valor)} aria-label={etiqueta} onChange={(e) => onCambiar(opciones.find((o) => String(o.value) === e.target.value)?.value ?? "")}>
      {opciones.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
    </select>
  );
  return icono ? <div className={styles.selector}>{icono}{select}</div> : select;
}

/* ---------- FormEquipo.tsx ---------- */
interface Datos {
  codigo: string; nombre: string; marca: string; serial: string;
  ubicacion: string; estado: Estado; id_categoria: number;
}

const VACIO: Datos = { codigo: "", nombre: "", marca: "", serial: "", ubicacion: "", estado: "DISPONIBLE", id_categoria: 0 };

const desde = (e: Equipo | null): Datos =>
  e ? { codigo: e.codigo, nombre: e.nombre, marca: e.marca ?? "", serial: e.serial ?? "", ubicacion: e.ubicacion ?? "", estado: e.estado, id_categoria: e.id_categoria } : VACIO;

interface PropsF {
  modo: "panel" | "modal";
  equipo: Equipo | null;
  categorias: Categoria[];
  marcas: string[];
  ubicaciones: string[];
  onGuardar: (datos: EquipoInput, id?: number) => Promise<void>;
  onListo?: () => void;
  onCancelar?: () => void;
}

export function FormEquipo({ modo, equipo, categorias, marcas, ubicaciones, onGuardar, onListo, onCancelar }: PropsF) {
  const [datos, setDatos] = useState<Datos>(desde(equipo));
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardando, setGuardando] = useState(false);

  function cambiar<K extends keyof Datos>(campo: K, valor: Datos[K]) {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: "" }));
  }

  function limpiar() {
    setDatos(VACIO);
    setErrores({});
    setErrorGeneral("");
  }

  function validar() {
    const e: Record<string, string> = {};
    if (!datos.codigo.trim()) e.codigo = "Escribe el código del equipo.";
    if (!datos.nombre.trim()) e.nombre = "Escribe el nombre del equipo.";
    if (!datos.id_categoria) e.id_categoria = "Elige una categoría.";
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault();
    setErrorGeneral("");
    if (!validar()) return;
    setGuardando(true);
    try {
      await onGuardar(
        {
          codigo: datos.codigo.trim(),
          nombre: datos.nombre.trim(),
          marca: datos.marca.trim() || null,
          serial: datos.serial.trim() || null,
          ubicacion: datos.ubicacion.trim() || null,
          estado: datos.estado,
          id_categoria: datos.id_categoria,
        },
        equipo?.id_equipo
      );
      if (modo === "panel") limpiar();
      onListo?.();
    } catch (e) {
      setErrorGeneral(e instanceof Error ? e.message : "No se pudo guardar el equipo.");
    } finally {
      setGuardando(false);
    }
  }

  const idMarcas = `marcas-${modo}`;
  const idUbic = `ubicaciones-${modo}`;

  return (
    <form onSubmit={enviar} noValidate>
      <div className={styles.grid}>
        <label className={`${styles.campo} ${styles.ancho}`}>
          <span>Código del equipo <i className={styles.req}>*</i></span>
          <input autoFocus={modo === "modal"} value={datos.codigo} maxLength={20} onChange={(e) => cambiar("codigo", e.target.value)} placeholder="Ej. EQ-004" />
          {errores.codigo && <small>{errores.codigo}</small>}
        </label>
        <label className={`${styles.campo} ${styles.ancho}`}>
          <span>Nombre del equipo <i className={styles.req}>*</i></span>
          <input value={datos.nombre} maxLength={100} onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Ej. Portátil Lenovo" />
          {errores.nombre && <small>{errores.nombre}</small>}
        </label>
        <label className={styles.campo}>
          <span>Marca</span>
          <input list={idMarcas} value={datos.marca} maxLength={50} onChange={(e) => cambiar("marca", e.target.value)} placeholder="Ej. Dell" />
          <datalist id={idMarcas}>{marcas.map((m) => <option key={m} value={m} />)}</datalist>
        </label>
        <div className={styles.campo}>
          <span>Categoría <i className={styles.req}>*</i></span>
          <Selector etiqueta="Categoría" valor={datos.id_categoria} opciones={[{ value: 0, label: "Seleccionar…" }, ...categorias.map((c) => ({ value: c.id_categoria, label: c.nombre }))]} onCambiar={(v) => cambiar("id_categoria", Number(v))} />
          {errores.id_categoria && <small>{errores.id_categoria}</small>}
        </div>
        <label className={styles.campo}>
          <span>Ubicación</span>
          <input list={idUbic} value={datos.ubicacion} maxLength={100} onChange={(e) => cambiar("ubicacion", e.target.value)} placeholder="Ej. Oficina 1" />
          <datalist id={idUbic}>{ubicaciones.map((u) => <option key={u} value={u} />)}</datalist>
        </label>
        <div className={styles.campo}>
          <span>Estado</span>
          <Selector etiqueta="Estado" valor={datos.estado} opciones={ESTADOS.map((s) => ({ value: s, label: ETIQUETA_ESTADO[s] }))} onCambiar={(v) => cambiar("estado", v as Estado)} />
        </div>
        <label className={`${styles.campo} ${styles.ancho}`}>
          <span>Serial</span>
          <input value={datos.serial} maxLength={100} onChange={(e) => cambiar("serial", e.target.value)} />
        </label>
      </div>
      {errorGeneral && <p className={styles.errorForm} role="alert">{errorGeneral}</p>}
      <div className={`${styles.acciones} ${modo === "panel" ? styles.accionesPanel : ""}`}>
        {modo === "panel" ? (
          <button type="button" className={styles.secundario} onClick={limpiar}><IconRefresh />Limpiar</button>
        ) : (
          <button type="button" className={styles.secundario} onClick={onCancelar}>Cancelar</button>
        )}
        <button type="submit" className={styles.primario} disabled={guardando}>
          {modo === "panel" && <IconSave />}
          {guardando ? "Guardando…" : equipo ? "Guardar cambios" : modo === "panel" ? "Guardar equipo" : "Registrar equipo"}
        </button>
      </div>
    </form>
  );
}

/* ---------- ModalesEquipo.tsx ---------- */
interface Opciones {
  categorias: Categoria[];
  equipos: Equipo[];
  onGuardar: (datos: EquipoInput, id?: number) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
}

/* Maneja los tres diálogos de un equipo: ver detalle, registrar/editar y eliminar. */
export function useModalesEquipo({ categorias, equipos, onGuardar, onEliminar }: Opciones) {
  const [form, setForm] = useState<{ equipo: Equipo | null } | null>(null);
  const [detalle, setDetalle] = useState<Equipo | null>(null);
  const [porEliminar, setPorEliminar] = useState<Equipo | null>(null);
  const [errorEliminar, setErrorEliminar] = useState("");

  const nombreCategoria = (id: number) => categorias.find((c) => c.id_categoria === id)?.nombre ?? "—";

  async function confirmarEliminar() {
    if (!porEliminar) return;
    try {
      await onEliminar(porEliminar.id_equipo);
      setPorEliminar(null);
      setErrorEliminar("");
    } catch (e) {
      setErrorEliminar(e instanceof Error ? e.message : "No se pudo eliminar el equipo.");
    }
  }

  const modales = (
    <>
      {form && (
        <Modal titulo={form.equipo ? "Editar equipo" : "Registrar equipo"} onCerrar={() => setForm(null)}>
          <FormEquipo
            key={form.equipo?.id_equipo ?? "nuevo"}
            modo="modal"
            equipo={form.equipo}
            categorias={categorias}
            marcas={valoresUnicos(equipos.map((e) => e.marca))}
            ubicaciones={valoresUnicos(equipos.map((e) => e.ubicacion))}
            onGuardar={onGuardar}
            onListo={() => setForm(null)}
            onCancelar={() => setForm(null)}
          />
        </Modal>
      )}

      {detalle && (
        <Modal titulo={detalle.nombre} chico onCerrar={() => setDetalle(null)}>
          <dl className={styles.detalle}>
            <dt>Código</dt><dd>{detalle.codigo}</dd>
            <dt>Marca</dt><dd>{detalle.marca || "—"}</dd>
            <dt>Serial</dt><dd>{detalle.serial || "—"}</dd>
            <dt>Categoría</dt><dd>{nombreCategoria(detalle.id_categoria)}</dd>
            <dt>Ubicación</dt><dd>{detalle.ubicacion || "—"}</dd>
            <dt>Estado</dt><dd><EstadoPill estado={detalle.estado} /></dd>
          </dl>
          <div className={styles.acciones}>
            <button className={styles.secundario} onClick={() => setDetalle(null)}>Cerrar</button>
          </div>
        </Modal>
      )}

      {porEliminar && (
        <Modal titulo="¿Eliminar este equipo?" chico alerta onCerrar={() => setPorEliminar(null)}>
          <p className={styles.textoModal}>
            Se eliminará <strong>{porEliminar.codigo} · {porEliminar.nombre}</strong>. Esta acción no se puede deshacer.
          </p>
          {errorEliminar && <p className={styles.errorForm} role="alert">{errorEliminar}</p>}
          <div className={styles.acciones}>
            <button className={styles.secundario} onClick={() => setPorEliminar(null)}>Cancelar</button>
            <button className={styles.peligroBoton} onClick={confirmarEliminar}>Eliminar equipo</button>
          </div>
        </Modal>
      )}
    </>
  );

  return {
    modales,
    nuevo: () => setForm({ equipo: null }),
    editar: (e: Equipo) => setForm({ equipo: e }),
    ver: (e: Equipo) => setDetalle(e),
    eliminar: (e: Equipo) => { setErrorEliminar(""); setPorEliminar(e); },
  };
}

/* ---------- TablaEquipos.tsx ---------- */
interface PropsTE {
  completa?: boolean;
  equipos: Equipo[];
  categorias: Categoria[];
  cargando: boolean;
  textoVacio: string;
  onVer: (e: Equipo) => void;
  onEditar: (e: Equipo) => void;
  onEliminar: (e: Equipo) => void;
}

export function TablaEquipos({ completa = false, equipos, categorias, cargando, textoVacio, onVer, onEditar, onEliminar }: PropsTE) {
  const columnas = completa ? 8 : 6;
  const nombreCategoria = (id: number) => categorias.find((c) => c.id_categoria === id)?.nombre ?? "—";

  return (
    <div className={styles.tablaWrap}>
      <table className={`${styles.tabla} ${completa ? styles.tablaAncha : ""}`}>
        <thead>
          <tr>
            <th>Código</th>
            <th>Equipo</th>
            {completa && <><th>Marca</th><th>Serial</th></>}
            <th>Categoría</th>
            <th>Ubicación</th>
            <th>Estado</th>
            <th className={styles.thAcciones}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {cargando ? (
            <tr><td colSpan={columnas} className={styles.vacio}>Cargando equipos…</td></tr>
          ) : equipos.length === 0 ? (
            <tr><td colSpan={columnas} className={styles.vacio}>{textoVacio}</td></tr>
          ) : (
            equipos.map((e) => {
              const categoria = nombreCategoria(e.id_categoria);
              const detalle = [e.marca, e.serial].filter(Boolean).join(" · ");
              return (
                <tr key={e.id_equipo}>
                  <td className={styles.codigo} data-label="Código">{e.codigo}</td>
                  <td>
                    <div className={styles.celdaEquipo}>
                      <span className={styles.mini}><IconoCategoria nombre={categoria} /></span>
                      <span>
                        <strong>{e.nombre}</strong>
                        {!completa && detalle && <small>{detalle}</small>}
                      </span>
                    </div>
                  </td>
                  {completa && <><td data-label="Marca">{e.marca || "—"}</td><td data-label="Serial">{e.serial || "—"}</td></>}
                  <td data-label="Categoría">{categoria}</td>
                  <td data-label="Ubicación">{e.ubicacion || "—"}</td>
                  <td data-label="Estado"><EstadoPill estado={e.estado} /></td>
                  <td className={styles.celdaAcciones}>
                    <div className={styles.grupoAcc}>
                      <button className={styles.accion} onClick={() => onVer(e)} aria-label={`Ver ${e.codigo}`} title="Ver"><IconEye /></button>
                      <button className={styles.accion} onClick={() => onEditar(e)} aria-label={`Editar ${e.codigo}`} title="Editar"><IconPencil /></button>
                      <button className={`${styles.accion} ${styles.accionPeligro}`} onClick={() => onEliminar(e)} aria-label={`Eliminar ${e.codigo}`} title="Eliminar"><IconTrash /></button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Dashboard.tsx ---------- */
const POR_PAGINA = 5;

interface PropsDash {
  equipos: Equipo[];
  categorias: Categoria[];
  busqueda: string;
  onBuscar: (valor: string) => void;
  cargando: boolean;
  filtros: Filtros;
  onFiltros: (f: Filtros) => void;
  onGuardar: (datos: EquipoInput, id?: number) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
}

export default function Dashboard({ equipos, categorias, busqueda, onBuscar, cargando, filtros, onFiltros, onGuardar, onEliminar }: PropsDash) {
  const m = useModalesEquipo({ categorias, equipos, onGuardar, onEliminar });
  const ubicaciones = useMemo(() => valoresUnicos(equipos.map((e) => e.ubicacion)), [equipos]);
  const visibles = useMemo(() => filtrarEquipos(equipos, busqueda, filtros), [equipos, busqueda, filtros]);

  const firma = `${busqueda}|${filtros.estado}|${filtros.categoria}|${filtros.ubicacion}`;
  const [pagina, setPagina] = usePagina(firma);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const pag = Math.min(pagina, paginas);
  const enPagina = visibles.slice((pag - 1) * POR_PAGINA, pag * POR_PAGINA);

  const cuenta = (s: Estado) => equipos.filter((e) => e.estado === s).length;
  const hayFiltros = busqueda || filtros.estado || filtros.categoria || filtros.ubicacion;
  const filtrarEstado = (estado: string) => onFiltros({ ...filtros, estado });
  const opcCategorias = [{ value: 0, label: "Categoría: Todas" }, ...categorias.map((c) => ({ value: c.id_categoria, label: c.nombre }))];
  const opcEstados = [{ value: "", label: "Estado: Todos" }, ...ESTADOS.map((s) => ({ value: s, label: ETIQUETA_ESTADO[s] }))];
  const opcUbicaciones = [{ value: "", label: "Ubicación: Todas" }, ...ubicaciones.map((u) => ({ value: u, label: u }))];

  return (
    <section>
      <Banner titulo="Equipos" subtitulo="Consulta y administra los equipos del inventario." icono={<IconMonitor />} accion={{ texto: "Registrar equipo", onClick: m.nuevo }} />

      <div className={styles.herramientas}>
        <div className={styles.buscador}>
          <IconSearch />
          <input type="search" value={busqueda} onChange={(e) => onBuscar(e.target.value)} placeholder="Buscar equipo…" aria-label="Buscar equipos por código, nombre, marca, serial o ubicación" />
        </div>
        <Selector icono={<IconFilter />} etiqueta="Filtrar por categoría" valor={filtros.categoria} opciones={opcCategorias} onCambiar={(v) => onFiltros({ ...filtros, categoria: Number(v) })} />
        <Selector icono={<IconCheck />} etiqueta="Filtrar por estado" valor={filtros.estado} opciones={opcEstados} onCambiar={(v) => filtrarEstado(String(v))} />
        <Selector icono={<IconPin />} etiqueta="Filtrar por ubicación" valor={filtros.ubicacion} opciones={opcUbicaciones} onCambiar={(v) => onFiltros({ ...filtros, ubicacion: String(v) })} />
      </div>

      <div className={styles.rejillaDatos}>
        <TarjetaDato tono="azul" serie={serieCategorias(equipos, categorias)} titulo="Equipos por categoría" icono={<IconMonitor />} valor={equipos.length} etiqueta="Total de equipos" onClick={() => onFiltros(SIN_FILTROS)} />
        <TarjetaDato tono="verde" serie={serieCategorias(equipos, categorias, "DISPONIBLE")} titulo="Equipos por categoría" icono={<IconCheck />} valor={cuenta("DISPONIBLE")} etiqueta="Disponibles" onClick={() => filtrarEstado("DISPONIBLE")} />
        <TarjetaDato tono="violeta" serie={serieCategorias(equipos, categorias, "EN_USO")} titulo="Equipos por categoría" icono={<IconUsers />} valor={cuenta("EN_USO")} etiqueta="En uso" onClick={() => filtrarEstado("EN_USO")} />
        <TarjetaDato tono="rojo" serie={serieCategorias(equipos, categorias, "INACTIVO")} titulo="Equipos por categoría" icono={<IconAlert />} valor={cuenta("INACTIVO")} etiqueta="Inactivos" onClick={() => filtrarEstado("INACTIVO")} />
      </div>

      <div className={styles.panel}>
        <div className={styles.panelCab}>
          <div>
            <h2 className={styles.panelTitulo}><IconList />Equipos registrados</h2>
            <p className={styles.panelSub}>Lista de todos los equipos del inventario.</p>
          </div>
        </div>
        <TablaEquipos
          completa
          equipos={enPagina}
          categorias={categorias}
          cargando={cargando}
          textoVacio={hayFiltros ? "Ningún equipo coincide con la búsqueda o los filtros." : "Aún no hay equipos. Registra el primero con el botón “Registrar equipo”."}
          onVer={m.ver}
          onEditar={m.editar}
          onEliminar={m.eliminar}
        />
        <Paginacion pagina={pag} total={visibles.length} porPagina={POR_PAGINA} unidad={`equipos${hayFiltros ? " filtrados" : ""}`} onCambiar={setPagina} />
      </div>

      {m.modales}
    </section>
  );
}