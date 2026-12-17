import { createContext } from "react";

/**
 * Informations sur l'élément ciblé par le clic droit (ex : la ligne d'un Table).
 */
export interface ContextMenuContexte {
	/** Données de la ligne ciblée */
	data?: any;
	/** Nœud AG Grid de la ligne ciblée */
	node?: any;
	/** Colonne ciblée */
	column?: any;
	/** Valeur de la cellule ciblée */
	value?: any;
}

/**
 * Fonction fournie par un composant enfant (ex : Table) pour retrouver l'élément ciblé à partir de la cible du clic droit.
 * Retourne null si le clic n'est pas sur un élément ciblable (ex : en-tête d'un Table).
 */
export type ContextMenuResolveur = (cible: EventTarget | null) => ContextMenuContexte | null;

/**
 * Permet à un composant enfant d'enregistrer un résolveur. Quand au moins un résolveur est enregistré,
 * le menu ne s'ouvre que si l'un d'eux trouve un élément ciblé.
 */
export const ContextMenuContext = createContext<((resolveur: ContextMenuResolveur) => () => void) | null>(null);
