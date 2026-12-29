// Le orchidee selvatiche e l'erica, costruite petalo per petalo, e il loro volo. Le usa la valle dell'Anapo.
import * as THREE from "three"

/** Un petalo: goccia piatta che parte dal centro, lunga e larga quanto si dice, girata di tanti gradi e un po' piegata. */
export const petalo = (lungo: number, largo: number, gradi: number, z = 0, piega = 0.25) => {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(largo * 0.9, lungo * 0.25, largo * 0.75, lungo * 0.9, 0, lungo)
  s.bezierCurveTo(-largo * 0.75, lungo * 0.9, -largo * 0.9, lungo * 0.25, 0, 0)
  const g = new THREE.ShapeGeometry(s, 7), p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, z - piega * (p.getY(i) / lungo) ** 2)
  g.computeVertexNormals()
  return g.rotateZ((gradi * Math.PI) / 180)
}
/** Un'orchidea selvatica (Ophrys): tre sepali rosa, due petali piccoli, il labello bruno e vellutato con l'orlo giallo. Raggio 1, guarda verso z. */
export const orchidea = () => [
  [petalo(1, 0.42, 0), "#f0a3cb"], [petalo(0.98, 0.42, 112), "#e98fc0"], [petalo(0.98, 0.42, -112), "#e98fc0"],
  [petalo(0.55, 0.2, 52, 0.05), "#c9508f"], [petalo(0.55, 0.2, -52, 0.05), "#c9508f"],
  [petalo(1.0, 0.56, 180, 0.08, 0.1), "#e8bd3f"], [petalo(0.88, 0.45, 180, 0.11, 0.1), "#5b2a1d"],
  [petalo(0.42, 0.2, 180, 0.14, 0.02).translate(0, -0.18, 0), "#a9b6d6"], [new THREE.SphereGeometry(0.13, 7, 5).translate(0, 0.04, 0.1), "#cfd86a"],
] as [THREE.BufferGeometry, string][]
/** Un rametto di erica: campanelle rosa attorno a uno stelo con le foglioline. Alto circa 2, parte da y = 0. */
export const erica = () => {
  const parti: [THREE.BufferGeometry, string][] = [[new THREE.CylinderGeometry(0.035, 0.05, 1.9, 5).translate(0, 0.95, 0), "#6d5a35"]]
  for (let i = 0; i < 9; i++) parti.push([new THREE.ConeGeometry(0.045, 0.42, 4).translate(0, 0.21, 0).rotateZ(1.0).rotateY(i * 2.4).translate(0, 0.12 + i * 0.1, 0), i % 2 ? "#5f7f3c" : "#4d6d35"])
  for (let i = 0; i < 15; i++) {
    const g = new THREE.SphereGeometry(0.15, 7, 5).scale(0.85, 1.25, 0.85).translate(0, -0.13, 0).rotateZ(0.75).translate(0.2, 0, 0).rotateY(i * 2.4)
    parti.push([g.translate(0, 0.88 + i * 0.077, 0), ["#e2559b", "#f07fb6", "#cf3f86"][i % 3]])
  }
  return parti
}

