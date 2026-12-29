// Le libellule che volano basse sull'acqua: Noto Antica e Cavagrande.
import * as THREE from "three"
import { caso } from "@/sezioni/privati/scena3d/stile"
import { unisci } from "./paesaggio"

/** Una libellula lunga 2, con la testa verso x. */
const libellula = () => {
  const ala = (x: number, giro: number) => new THREE.SphereGeometry(1, 8, 4).scale(0.17, 0.012, 0.62).translate(0, 0.08, 0.62).rotateY(giro).translate(x, 0, 0)
  return unisci([
    [new THREE.CylinderGeometry(0.05, 0.07, 1.5, 6).rotateZ(Math.PI / 2).translate(-0.45, 0, 0), "#1f8fc4"],
    [new THREE.SphereGeometry(0.15, 8, 6).scale(1.4, 1, 1).translate(0.4, 0, 0), "#1a6fa0"], [new THREE.SphereGeometry(0.12, 8, 6).translate(0.68, 0, 0), "#0f4f66"],
    [ala(0.45, 0.2), "#dff3f2"], [ala(0.25, -0.25), "#dff3f2"], [ala(0.45, Math.PI - 0.2), "#dff3f2"], [ala(0.25, Math.PI + 0.25), "#dff3f2"],
  ])
}
export type Volo = (g: THREE.BufferGeometry, quanti: number, corpo: string, extra: string, posa: (o: THREE.Object3D, i: number, t: number) => void) => void

/** centro = attorno a che punto gira ognuna. */
export const libellule = (vola: Volo, quante: number, centro: (i: number) => number[]) =>
  vola(libellula(), quante, "c = tempera(c, vec3(0.0, 1.0, 0.0)) * 1.1;", "p.y += sin(uT * 42.0 + piede.x) * abs(position.z) * .012;", (o, i, t) => {
    // Vanno a scatti: un tratto veloce, poi si fermano a mezz'aria
    const f = t * 0.42 + caso(i, 5) * 9, k = Math.floor(f), s = Math.min(1, (f - k) * 3.2), m = s * s * (3 - 2 * s)
    const meta = (n: number, a: number, r: number) => (caso(n + i * 31, a) - 0.5) * r
    const [x, y, z] = centro(i), da = [meta(k, 1, 0.9), meta(k, 2, 0.16), meta(k, 3, 0.8)], a = [meta(k + 1, 1, 0.9), meta(k + 1, 2, 0.16), meta(k + 1, 3, 0.8)]
    o.position.set(x + da[0] + (a[0] - da[0]) * m, y + da[1] + (a[1] - da[1]) * m + Math.sin(t * 3 + i) * 0.008, z + da[2] + (a[2] - da[2]) * m)
    o.rotation.set(0, Math.atan2(-(a[2] - da[2]), a[0] - da[0]), 0)
    o.scale.setScalar(0.062)
  })
