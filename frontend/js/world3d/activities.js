/* Đạo cụ, hiệu ứng và tư thế nhân vật của từng hoạt động với môi trường. Mỗi kiểu một hình ảnh và không khí riêng.
   Chỉ dựng hình bằng khối trong mã; không ngẫu nhiên giữa các lần; tiến độ 0..1 chỉ làm cảnh đẹp thêm. */
import { Blocks } from './voxel.js'

const box = (...args) => new Blocks().add(...args).build()

/** Các hạt nhỏ dùng lại cho giọt nước, cánh hoa, bướm, đom đóm, chữ Z, tia sáng. */
function particles(group, count, color, size, glow = true) {
  return Array.from({ length: count }, (_, i) => {
    const node = box(0, 0, 0, size, size, size, color, glow)
    node.visible = false
    group.add(node)
    return { node, seed: (i + 0.5) / count }
  })
}
const loop = (t, seed, speed = 1) => (t * speed + seed) % 1

function sign(group, x, z) {                                  // cờ nhỏ có ngôi sao: "nơi này là của bạn"
  const node = new Blocks().add(0, 0.7, 0, 0.12, 1.4, 0.12, '#8E6248').add(0.35, 1.2, 0, 0.6, 0.4, 0.08, '#8B7CF6')
    .add(0.35, 1.2, 0.06, 0.16, 0.16, 0.04, '#FFD36E', true).add(0, 1.5, 0, 0.22, 0.22, 0.22, '#FFD36E', true).build()
  node.position.set(x, 0, z)
  group.add(node)
  return node
}

const BUILDERS = {
  rest(group, theme, low) {
    group.add(new Blocks().add(-1.5, 0.8, 0, 0.25, 1.6, 0.25, '#8E6248').add(1.5, 0.8, 0, 0.25, 1.6, 0.25, '#8E6248').build())
    const swing = new Blocks().add(0, 0, 0, 2.1, 0.14, 0.85, '#F59E8B').add(-1.2, 0.18, 0, 0.45, 0.12, 0.6, '#FFF6E8').add(1.2, 0.18, 0, 0.45, 0.12, 0.6, '#FFF6E8').build()
    swing.position.y = 0.8
    const pillow = box(-0.7, 0.17, 0, 0.55, 0.22, 0.6, '#C4B5FD')
    swing.add(pillow); group.add(swing)
    const zzz = particles(group, low ? 3 : 5, '#FFFFFF', 0.16)
    return {
      update({ t, active, owned, still }) {
        swing.position.x = still ? 0 : Math.sin(t * 1.4) * (active ? 0.22 : 0.05)
        pillow.visible = owned
        for (const { node, seed } of zzz) { const k = loop(t, seed, 0.25); node.visible = active; node.position.set(0.3 + k * 0.9, 1.5 + (still ? seed : k) * 1.6, 0); node.scale.setScalar(0.5 + (still ? seed : k)) }
      },
      pose: ({ t, still }) => ({ x: (still ? 0 : Math.sin(t * 1.4) * 0.22) + 0.75, y: 1.0, z: 0, rx: 0, ry: 0, rz: Math.PI / 2, legs: 0 })
    }
  },
  water(group, theme) {
    group.add(new Blocks().add(0, 0.18, 0, 2.6, 0.36, 1.2, '#B98563').add(0, 0.38, 0, 2.4, 0.08, 1, '#7A5340').build())
    const sprouts = [-0.95, -0.57, -0.19, 0.19, 0.57, 0.95].map((x, i) => {
      const node = new Blocks().add(0, 0.25, 0, 0.1, 0.5, 0.1, '#6FBF73').add(0, 0.55, 0, 0.3, 0.22, 0.3, theme.flowers[i % theme.flowers.length]).add(0.13, 0.22, 0, 0.18, 0.08, 0.12, '#83CC80').build()
      node.position.set(x, 0.42, 0); group.add(node)
      return node
    })
    const can = new Blocks().add(0, 0, 0, 0.5, 0.4, 0.35, '#5BB5E8').add(0.4, 0.08, 0, 0.4, 0.1, 0.1, '#5BB5E8').add(-0.1, 0.3, 0, 0.3, 0.08, 0.12, '#3E8FC4').build()
    group.add(can)
    const drops = particles(group, 8, '#BFE9FF', 0.09)
    return {
      update({ t, progress, active, owned, still }) {
        const grown = owned ? 1 : progress
        sprouts.forEach((node, i) => node.scale.setScalar(0.45 + 0.75 * Math.max(0, Math.min(1, grown * 6 - i * 0.6))))
        can.visible = active; can.position.set(still ? 0 : Math.sin(t * 1.2) * 0.8, 1.55, 0.25); can.rotation.z = -0.45
        for (const { node, seed } of drops) { const k = loop(t, seed, 1.1); node.visible = active && !still; node.position.set(can.position.x + 0.55 + seed * 0.2, 1.5 - k, 0.25 - seed * 0.3) }
      },
      pose: () => ({ x: -0.2, y: 0, z: 1.35, rx: 0.18, ry: Math.PI, rz: 0, legs: 0 })
    }
  },
  pick(group, theme) {
    const flowers = Array.from({ length: 6 }, (_, i) => {
      const node = new Blocks().add(0, 0.25, 0, 0.08, 0.5, 0.08, '#6FBF73').add(0, 0.55, 0, 0.32, 0.2, 0.32, theme.flowers[i % theme.flowers.length]).add(0, 0.67, 0, 0.12, 0.08, 0.12, '#FFD36E', true).build()
      node.position.set(Math.cos(i / 6 * Math.PI * 2) * 1.1, 0, Math.sin(i / 6 * Math.PI * 2) * 0.8); group.add(node)
      return node
    })
    group.add(new Blocks().add(0, 0.22, 0, 0.8, 0.4, 0.6, '#C9A27E').add(0, 0.62, 0, 0.8, 0.08, 0.08, '#8E6248').add(-0.38, 0.5, 0, 0.08, 0.3, 0.08, '#8E6248').add(0.38, 0.5, 0, 0.08, 0.3, 0.08, '#8E6248').build())
    const gathered = theme.flowers.concat(theme.flowers).slice(0, 6).map((color, i) => { const node = box((i % 3 - 1) * 0.22, 0.48, (i < 3 ? -0.12 : 0.12), 0.18, 0.14, 0.18, color); node.visible = false; group.add(node); return node })
    const petals = particles(group, 7, theme.flowers[0], 0.1)
    return {
      update({ t, progress, active, owned, still }) {
        const count = Math.round(progress * 6)
        flowers.forEach((node, i) => node.scale.setScalar(active && i < count ? 0.35 : 1))
        gathered.forEach((node, i) => { node.visible = owned || i < count })
        for (const { node, seed } of petals) { const k = loop(t, seed, 0.35); node.visible = active && !still; node.position.set(Math.cos(seed * 12 + k * 3) * 1.3, 1.8 - k * 1.6, Math.sin(seed * 9 + k * 2)) }
      },
      pose: ({ t, still }) => ({ x: -1.5, y: still ? 0 : Math.abs(Math.sin(t * 2.4)) * 0.1, z: 0.9, rx: 0.3, ry: Math.PI * 0.7, rz: 0, legs: 0 })
    }
  },
  gaze(group, theme, low) {
    const blocks = new Blocks()
    for (const [x, z, h, i] of [[-1.2, -0.3, 1.1, 0], [-0.5, 0.4, 0.8, 1], [0.2, -0.5, 1.35, 2], [0.8, 0.3, 0.9, 3], [1.35, -0.2, 1.15, 0]]) blocks.add(x, h / 2, z, 0.1, h, 0.1, theme.leaf[0]).add(x, h + 0.12, z, 0.42, 0.28, 0.42, theme.flowers[i % theme.flowers.length]).add(x, h + 0.3, z, 0.14, 0.1, 0.14, '#FFD36E', true)
    group.add(blocks.build())
    const wings = particles(group, low ? 4 : 8, theme.light < 0.9 ? '#FFF1A8' : '#C4B5FD', 0.16)
    return {
      update({ t, progress, active, owned, still }) {
        const shown = 2 + Math.round((owned ? 1 : progress) * (wings.length - 2))
        wings.forEach(({ node, seed }, i) => {
          const a = (still ? 0 : t * (0.4 + seed * 0.5)) + seed * 20
          node.visible = (active || owned) && i < shown
          node.position.set(Math.cos(a) * (1 + seed), 1.5 + Math.sin(a * 2.3) * 0.35 + seed * 0.5, Math.sin(a) * (0.8 + seed * 0.6))
          node.scale.set(still ? 1 : 0.6 + Math.abs(Math.sin(t * 9 + seed * 7)) * 0.8, 0.5, 1)
        })
      },
      pose: () => ({ x: 0.2, y: -0.25, z: 1.9, rx: -0.08, ry: Math.PI, rz: 0, legs: -1.35 })
    }
  },
  swim(group) {
    const ring = new Blocks()
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ring.add(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6, 0.3, 0.18, 0.3, i % 2 ? '#FFFFFF' : '#F27C9E') }
    const float = ring.build(); float.position.set(1.1, 0.14, -0.6); group.add(float)
    const ripples = particles(group, 10, '#FFFFFF', 0.12), splash = particles(group, 6, '#BFE9FF', 0.14)
    return {
      update({ t, progress, active, owned, still }) {
        float.visible = owned
        float.position.y = 0.14 + (still ? 0 : Math.sin(t * 1.6) * 0.05)
        ripples.forEach(({ node, seed }) => { const a = seed * Math.PI * 2, r = 0.7 + (still ? 0.5 : loop(t, 0, 0.5)) * 1.2; node.visible = active; node.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r) })
        splash.forEach(({ node, seed }) => { const k = loop(t, seed, 1.4); node.visible = active && !still && progress > 0; node.position.set((seed - 0.5) * 1.6, 0.15 + Math.sin(k * Math.PI) * 0.9, 0.35 - k * 0.6) })
      },
      pose: ({ t, still }) => ({ x: still ? 0 : Math.sin(t * 0.7) * 0.5, y: -0.75 + (still ? 0 : Math.sin(t * 2.2) * 0.08), z: 0, rx: 0.12, ry: still ? 0 : Math.sin(t * 0.5) * 0.6, rz: 0, legs: still ? 0 : Math.sin(t * 6) * 0.5 })
    }
  },
  breathe(group) {
    group.add(new Blocks().add(0, 0.42, 0.9, 1.9, 0.14, 0.6, '#C9A27E').add(-0.8, 0.2, 0.9, 0.16, 0.4, 0.5, '#8E6248').add(0.8, 0.2, 0.9, 0.16, 0.4, 0.5, '#8E6248').add(0, 0.82, 1.2, 1.9, 0.5, 0.12, '#D9A97F').build())
    const halo = Array.from({ length: 14 }, (_, i) => { const node = box(0, 0, 0, 0.14, 0.14, 0.14, i % 2 ? '#BFE9FF' : '#FFFFFF', true); group.add(node); return { node, angle: i / 14 * Math.PI * 2 } })
    return {
      update({ t, active, owned, still }) {
        const phase = ((t % 8) + 8) % 8, swell = still ? 0.5 : phase < 3 ? phase / 3 : 1 - (phase - 3) / 5      // hít 3 giây, thở ra 5 giây
        for (const { node, angle } of halo) { const r = 0.7 + swell * 1.1; node.visible = active || owned; node.position.set(Math.cos(angle) * r, 0.12, Math.sin(angle) * r - 0.6) }
      },
      pose: () => ({ x: 0, y: -0.05, z: 0.75, rx: 0, ry: Math.PI, rz: 0, legs: -1.35 })
    }
  },
  light(group) {
    const lamps = [-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => {
      const z = Math.abs(x) * 0.35 - 0.4
      group.add(new Blocks().add(x, 0.55, z, 0.1, 1.1, 0.1, '#3A3550').add(x, 1.5, z, 0.5, 0.1, 0.5, '#6D5DD3').add(x, 1.25, z, 0.34, 0.36, 0.34, '#8C86A8').build())
      const glow = box(x, 1.25, z, 0.42, 0.42, 0.42, i % 2 ? '#FFD36E' : '#FFB86E', true); glow.visible = false; group.add(glow)
      return glow
    })
    const sparks = particles(group, 8, '#FFF1A8', 0.08)
    return {
      update({ t, progress, active, owned, still }) {
        const lit = owned ? 5 : Math.round(progress * 5)
        lamps.forEach((node, i) => { node.visible = i < lit })
        sparks.forEach(({ node, seed }) => { const k = loop(t, seed, 0.3); node.visible = (active || owned) && !still && lit > 0; node.position.set((seed - 0.5) * 3.6, 0.8 + k * 1.6, Math.sin(seed * 11) * 0.7) })
      },
      pose: () => ({ x: 0, y: 0, z: 1.4, rx: 0, ry: Math.PI, rz: 0, legs: 0 })
    }
  },
  discover(group, theme) {
    group.add(new Blocks().add(0, 0.12, 0, 2.2, 0.24, 1.6, '#CFC8D8').add(-0.75, 0.95, 0, 0.35, 1.45, 0.35, '#A9A1B8').add(0.75, 0.95, 0, 0.35, 1.45, 0.35, '#A9A1B8').add(0, 1.8, 0, 1.95, 0.3, 0.4, '#8B7CF6').build())
    const gem = new Blocks().add(0, 0, 0, 0.5, 0.7, 0.5, '#8FE0CF', true).add(0, 0.5, 0, 0.24, 0.24, 0.24, '#FFFFFF', true).add(0, -0.5, 0, 0.24, 0.24, 0.24, '#8FE0CF', true).build()
    gem.position.set(0, 1.0, 0); group.add(gem)
    const mist = [[-1, 0.5, 0.7], [0, 0.45, 0.9], [1, 0.55, 0.6], [-0.7, 1.3, 0.55], [0.7, 1.35, 0.65], [0, 1.1, 0.75]].map(([x, y, z], i) => {
      const node = new Blocks().add(0, 0, 0, 1, 0.7, 0.5, theme.light < 0.9 ? '#8C86C4' : '#FFFFFF').add(0.35, 0.35, 0, 0.55, 0.4, 0.4, theme.light < 0.9 ? '#A39DD6' : '#F4F1FF').build()
      node.position.set(x, y, z); group.add(node)
      return { node, x, i }
    })
    return {
      update({ t, progress, owned, still }) {
        const cleared = owned ? 6 : Math.round(progress * 6)
        mist.forEach(({ node, x, i }) => { node.visible = i >= cleared; node.position.x = x + (still ? 0 : Math.sin(t * 0.8 + i) * 0.12) })
        gem.visible = cleared >= 3
        if (!still) { gem.rotation.y = t * 0.9; gem.position.y = 1 + Math.sin(t * 1.7) * 0.1 }
      },
      pose: () => ({ x: 0, y: 0, z: 2, rx: 0, ry: Math.PI, rz: 0, legs: 0 })
    }
  }
}

export const ACTIVITY_KINDS = Object.freeze(Object.keys(BUILDERS))

/** Dựng một hoạt động tại chỗ. Trả { group, update(trạng thái), pose(trạng thái) } — pose theo tọa độ cục bộ. */
export function buildActivity(kind, point, theme, y = 0, low = false) {
  const group = box(0, -5, 0, 0.01, 0.01, 0.01, '#000000')          // nhóm rỗng cùng cách giải phóng với mọi khối
  group.position.set(point.x, y, point.z)
  const made = (BUILDERS[kind] || BUILDERS.discover)(group, theme, low)
  const flag = sign(group, kind === 'swim' ? -(point.r || 2) - 0.2 : -2, kind === 'swim' ? 0 : -0.7)
  return {
    group, kind, x: point.x, y, z: point.z,
    update(state) { flag.visible = state.owned; made.update(state) },
    pose: state => made.pose(state)
  }
}
