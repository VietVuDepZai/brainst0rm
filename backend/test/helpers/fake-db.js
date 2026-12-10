import { randomUUID } from 'node:crypto'

/**
 * DB giả trong bộ nhớ, mô phỏng đúng tập con API supabase-js mà service theo dõi dùng
 * (select/insert/update/delete + eq/neq/in/is/not/order/limit/range/single/maybeSingle),
 * kèm ràng buộc unique (mã lỗi 23505) và cascade — đủ để test idempotency và cô lập dữ liệu.
 */
export function createFakeDb(seed = {}, { unique = {}, cascade = {} } = {}) {
  const tables = Object.fromEntries(Object.entries(seed).map(([name, rows]) => [name, rows.map(row => ({ ...row }))]))
  const rowsOf = name => (tables[name] ||= [])
  const failures = []
  const clone = row => (row === undefined || row === null ? row : JSON.parse(JSON.stringify(row)))

  class Query {
    constructor(table) {
      Object.assign(this, { table, op: 'select', filters: [], sort: [], max: null, offset: 0, payload: null, returning: false, mode: 'many' })
    }
    select(columns) { this.columns = typeof columns === 'string' ? columns : ''; if (this.op !== 'select') this.returning = true; return this }
    insert(payload) { this.op = 'insert'; this.payload = payload; return this }
    update(payload) { this.op = 'update'; this.payload = payload; return this }
    delete() { this.op = 'delete'; return this }
    eq(column, value) { this.filters.push(row => row[column] === value); return this }
    neq(column, value) { this.filters.push(row => row[column] !== value); return this }
    in(column, values) { this.filters.push(row => values.includes(row[column])); return this }
    is(column, value) { this.filters.push(row => (value === null ? row[column] === null || row[column] === undefined : row[column] === value)); return this }
    not(column, operator, value) { this.filters.push(row => !(operator === 'is' && value === null ? row[column] === null || row[column] === undefined : row[column] === value)); return this }
    gte(column, value) { this.filters.push(row => row[column] >= value); return this }
    gt(column, value) { this.filters.push(row => row[column] > value); return this }
    lte(column, value) { this.filters.push(row => row[column] <= value); return this }
    lt(column, value) { this.filters.push(row => row[column] < value); return this }
    ilike(column, pattern) {
      // như Postgres: % = chuỗi bất kỳ, _ = một ký tự bất kỳ, \ thoát ký tự kế tiếp
      let source = ''
      for (let i = 0, text = String(pattern); i < text.length; i++) {
        const char = text[i]
        if (char === '\\' && i + 1 < text.length) source += text[++i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        else source += char === '%' ? '.*' : char === '_' ? '.' : char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      }
      const expression = new RegExp(`^${source}$`, 'is')
      this.filters.push(row => expression.test(String(row[column] ?? '')))
      return this
    }
    order(column, { ascending = true } = {}) { this.sort.push([column, ascending]); return this }
    limit(count) { this.max = count; return this }
    range(from, to) { this.offset = from; this.max = to - from + 1; return this }
    maybeSingle() { this.mode = 'maybe'; return this }
    single() { this.mode = 'one'; return this }

    matches() { return rowsOf(this.table).filter(row => this.filters.every(test => test(row))) }
    shape(rows) {
      if (this.mode === 'many') return { data: rows.map(clone), error: null }
      if (this.mode === 'maybe') return { data: clone(rows[0] ?? null), error: null }
      return rows.length === 1 ? { data: clone(rows[0]), error: null } : { data: null, error: { code: 'PGRST116', message: 'no single row' } }
    }
    run() {
      const failure = failures.find(item => item.test(this.table, this.op))
      if (failure) return { data: null, error: { code: failure.code, message: failure.message || 'fake failure' } }
      if (this.op === 'insert') {
        const created = []
        for (const input of Array.isArray(this.payload) ? this.payload : [this.payload]) {
          const row = { id: randomUUID(), created_at: new Date().toISOString(), ...input }
          for (const columns of unique[this.table] || [])
            if (rowsOf(this.table).some(existing => columns.every(column => existing[column] === row[column])))
              return { data: null, error: { code: '23505', message: 'duplicate key value' } }
          rowsOf(this.table).push(row); created.push(row)
        }
        return this.returning ? this.shape(created) : { data: null, error: null }
      }
      if (this.op === 'update') {
        const hit = this.matches()
        hit.forEach(row => Object.assign(row, this.payload))
        return this.returning ? this.shape(hit) : { data: null, error: null }
      }
      if (this.op === 'delete') {
        const hit = new Set(this.matches())
        tables[this.table] = rowsOf(this.table).filter(row => !hit.has(row))
        for (const [child, column] of cascade[this.table] || [])
          tables[child] = rowsOf(child).filter(row => ![...hit].some(parent => parent.id === row[column]))
        return { data: null, error: null }
      }
      let rows = this.matches()
      for (const [column, ascending] of [...this.sort].reverse())
        rows = [...rows].sort((a, b) => (a[column] > b[column] ? 1 : a[column] < b[column] ? -1 : 0) * (ascending ? 1 : -1))
      let page = rows.slice(this.offset, this.offset + (this.max ?? rows.length))
      // nhúng quan hệ tối thiểu mà ứng dụng dùng: questions → question_options(*)
      if (this.table === 'questions' && (this.columns || '').includes('question_options(*)')) page = page.map(row => ({ ...row, question_options: rowsOf('question_options').filter(option => option.question_id === row.id) }))
      return { ...this.shape(page), count: rows.length }
    }
    then(resolve, reject) { return Promise.resolve(this.run()).then(resolve, reject) }
  }

  return {
    from: table => new Query(table),
    tables, rowsOf,
    failWhen: (test, code = 'XX000', message) => failures.push({ test, code, message }),
    clearFailures: () => { failures.length = 0 }
  }
}

export const TRACKING_CONSTRAINTS = {
  unique: { reward_world_items: [['profile_id', 'item_key']], tracking_credentials: [['token_hash']], tracking_sessions: [['response_id']], tracking_accounts: [['profile_id'], ['username']] },
  cascade: {
    tracking_profiles: [['tracking_credentials', 'profile_id'], ['tracking_consents', 'profile_id'], ['tracking_sessions', 'profile_id'], ['tracking_accounts', 'profile_id'], ['reward_world_items', 'profile_id']]
  }
}
