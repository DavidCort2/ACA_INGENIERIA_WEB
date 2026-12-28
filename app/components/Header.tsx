import styles from "../css/Header.module.css";
import { IconBell, IconChevronAbajo } from "./Dashboard";

interface Props {
  usuario: string;
  alertas: number; // equipos inactivos
  onMenu: () => void;
}

const iniciales = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

export default function Header({ usuario, alertas, onMenu }: Props) {
  const texto = alertas === 1 ? "1 equipo inactivo" : `${alertas} equipos inactivos`;
  return (
    <header className={styles.header}>
      <button className={styles.menu} onClick={onMenu} aria-label="Abrir menú">
        <span /><span /><span />
      </button>
      <div className={styles.derecha}>
        <div className={styles.usuario}>
          <span className={styles.avatar}>{iniciales(usuario)}</span>
          <span className={styles.nombre}>{usuario}</span>
          <IconChevronAbajo />
        </div>
      </div>
    </header>
  );
}