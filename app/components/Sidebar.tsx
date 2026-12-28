import styles from "../css/Sidebar.module.css";
import { IconGrid, IconList, IconMonitor } from "./Dashboard";

export type Vista = "inicio" | "equipos" | "categorias";

interface Props {
  vista: Vista;
  abierto: boolean;
  onCambiar: (v: Vista) => void;
  onCerrar: () => void;
}

const ITEMS: { id: Vista; texto: string; icono: React.ReactNode }[] = [
  { id: "inicio", texto: "Inicio", icono: <IconGrid /> },
  { id: "equipos", texto: "Equipos", icono: <IconMonitor /> },
  { id: "categorias", texto: "Categorías", icono: <IconList /> },
];

export default function Sidebar({ vista, abierto, onCambiar, onCerrar }: Props) {
  return (
    <>
      {abierto && <div className={styles.velo} onClick={onCerrar} aria-hidden="true" />}
      <aside className={`${styles.sidebar} ${abierto ? styles.abierto : ""}`}>
        <div className={styles.marca}>
          <div className={styles.logo}>IT</div>
          <div className={styles.marcaTexto}>
            <strong>TechInventory</strong>
            <span>Gestión de activos TI</span>
          </div>
        </div>

        <p className={styles.seccion}>Menú principal</p>
        <nav className={styles.nav} aria-label="Principal">
          {ITEMS.map((i) => (
            <button
              key={i.id}
              className={`${styles.item} ${vista === i.id ? styles.activo : ""}`}
              aria-current={vista === i.id ? "page" : undefined}
              onClick={() => onCambiar(i.id)}
            >
              {i.icono}
              {i.texto}
            </button>
          ))}
        </nav>

        <svg className={styles.circuito} viewBox="0 0 200 110" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M0 82H40L70 52H100L126 26" />
          <path d="M0 102H80L100 84H150" />
          <circle cx="126" cy="24" r="4.5" /><circle cx="152" cy="84" r="4.5" /><circle cx="100" cy="52" r="3" />
        </svg>
      </aside>
    </>
  );
}