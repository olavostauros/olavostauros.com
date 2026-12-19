import { facts } from "./facts";
import { links } from "./site";

export const papiro = {
  name: "papiro",
  recognition: `${facts.hackBrasil.label} ${facts.hackBrasil.value}`,
  track: "Acesso à educação",
  description: `Reuni mais de ${facts.papiroQuestions.value} questões de concursos com gabarito da banca e explicações da IA. Grátis e sem cadastro.`,
  href: links.papiro,
};

export const usher = {
  name: "Usher",
  company: "Evento Livre",
  description: `Criei um guia de eventos para ${facts.usherCities.value} cidades. Filtre por categoria, confira o local e veja onde comprar o ingresso.`,
  href: links.usher,
};
