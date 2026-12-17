import type { Caracter, RubroConEscena } from "@/lib/boceto/paletas";
import type { CanalId, RubroId } from "./rubros";

/**
 * «Lo que ya estás pensando»: por cada rubro, la objeción de siempre y lo que
 * le contestamos. Sale de la tabla del §3 del perfil de marca.
 */
export type Audience = {
  rubro: Exclude<RubroId, "otra">;
  caracter: Caracter;
  pieza: "1" | "2" | "3";
  objection: string;
  answer: string;
  /** Dónde lo encuentran hoy, si la objeción ya lo dice. */
  canal?: CanalId;
};

export const audiences: Audience[] = [
  {
    rubro: "inmobiliaria",
    caracter: "atrevida",
    pieza: "1",
    objection: "Ya estoy en los portales.",
    answer: "Ahí sos una más entre cien. En tu web sos la única.",
    canal: "portales",
  },
  {
    rubro: "producto",
    caracter: "calida",
    pieza: "1",
    objection: "Con Instagram me alcanza.",
    answer: "Instagram muestra. La web explica y convence.",
    canal: "instagram",
  },
  {
    rubro: "profesional",
    caracter: "sobria",
    pieza: "2",
    objection: "Me llegan por recomendación.",
    answer: "El que te recomiendan igual te googlea.",
    canal: "recomendacion",
  },
  {
    rubro: "marca",
    caracter: "atrevida",
    pieza: "2",
    objection: "Una plantilla es más barata.",
    answer: "Y se parece a otras mil.",
  },
  {
    rubro: "comercio",
    caracter: "calida",
    pieza: "1",
    objection: "No vendo online.",
    answer: "La web también atiende cuando cerrás.",
    canal: "ninguno",
  },
  {
    rubro: "estudio",
    caracter: "atrevida",
    pieza: "3",
    objection: "Me la hago yo en un rato.",
    answer: "Se nota. Y tu trabajo no se hizo en un rato.",
  },
  {
    rubro: "turnos",
    caracter: "exclusiva",
    pieza: "1",
    objection: "Con WhatsApp me alcanza.",
    answer: "No lo dejes. Hacé que el pedido te llegue ordenado.",
  },
];

export type Escena = RubroConEscena;
